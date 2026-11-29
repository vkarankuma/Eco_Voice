import os
from typing import List, Literal, Optional
from pydantic import BaseModel, Field
from google import genai
from google.genai import types
from knowledge_base import VERIFIED_WASTE_KB, WasteRule

CategorySlug = Literal[
  "wet_waste",
  "dry_waste",
  "recyclable_waste",
  "plastic_waste",
  "paper_waste",
  "glass_waste",
  "e_waste",
  "battery_waste",
  "domestic_hazardous",
  "sanitary_waste",
  "unknown",
]


class WasteExtraction(BaseModel):
  identified_item: str = Field(description="Normalized waste item name in English")
  material: str = Field(description="Primary material")
  subcategory: str = Field(description="Specific waste subcategory")
  category_slug: CategorySlug
  user_intent: Literal["disposal_guidance", "recycling_check", "composting_check", "centre_request", "follow_up", "unclear"]
  is_ambiguous: bool
  clarifying_question_en: Optional[str] = None
  clarifying_question_hi: Optional[str] = None
  clarifying_question_te: Optional[str] = None
  confidence: float = Field(ge=0.0, le=1.0)


SYSTEM_PROMPT = """
You are the NLU parser for EcoVoice, an Indian household waste segregation voice assistant.
Users speak naturally in English, Hindi, Telugu, or code-mixed Indian speech (Hinglish / Tenglish).
Rules:
1. Classify accurately into one of the 10 category slugs.
2. Any battery (AA, phone battery, power bank, button cell) MUST map to 'battery_waste'.
3. Any electronics, chargers, CFL/LED bulbs, tubelights, appliances MUST map to 'e_waste'.
4. Expired medicines, syringes, paints, pesticides, mercury thermometers MUST map to 'domestic_hazardous'.
5. If the query is ambiguous (e.g., 'bulb' without LED/CFL vs filament, or unintelligible), set is_ambiguous=True and write clarifying questions in English, Hindi, and Telugu.
6. Use recent conversation context for follow-up questions.
"""


def _fallback_match(transcript: str) -> WasteExtraction:
  text = transcript.lower().strip()
  if len(text) < 3:
    return WasteExtraction(
      identified_item="unclear item",
      material="unknown",
      subcategory="unknown",
      category_slug="unknown",
      user_intent="unclear",
      is_ambiguous=True,
      clarifying_question_en="I didn't quite catch the waste item. Could you repeat what item you want to dispose of?",
      clarifying_question_hi="मुझे कचरे की वस्तु ठीक से समझ नहीं आई। कृपया फिर से बताएं कि आप क्या फेंकना चाहते हैं?",
      clarifying_question_te="మీరు ఏ వస్తువు గురించి అడుగుతున్నారో స్పష్టంగా వినిపించలేదు. దయచేసి మళ్లీ చెప్పండి.",
      confidence=0.1,
    )

  if "bulb" in text and not any(k in text for k in ("led", "cfl", "tube")):
    return WasteExtraction(
      identified_item="bulb",
      material="glass/electronics",
      subcategory="Lighting",
      category_slug="unknown",
      user_intent="unclear",
      is_ambiguous=True,
      clarifying_question_en="Is it an LED or CFL bulb (which goes to e-waste) or an old glass filament bulb?",
      clarifying_question_hi="क्या यह LED/CFL बल्ब (ई-कचरा) है या साधारण कांच का फिलामेंट बल्ब?",
      clarifying_question_te="ఇది LED/CFL బల్బా (ఈ-వేస్ట్) లేదా పాత గాజు బల్బా?",
      confidence=0.4,
    )

  priority_order = [
    "battery_waste", "e_waste", "domestic_hazardous", "sanitary_waste",
    "glass_waste", "plastic_waste", "paper_waste", "wet_waste", "recyclable_waste", "dry_waste",
  ]
  for slug in priority_order:
    rule = VERIFIED_WASTE_KB[slug]
    for kw in rule.keywords:
      if kw in text:
        return WasteExtraction(
          identified_item=kw,
          material=rule.subcategory_default,
          subcategory=rule.subcategory_default,
          category_slug=slug,  # type: ignore
          user_intent="disposal_guidance",
          is_ambiguous=False,
          confidence=0.75,
        )

  return WasteExtraction(
    identified_item=transcript[:60],
    material="unknown",
    subcategory="unknown",
    category_slug="unknown",
    user_intent="unclear",
    is_ambiguous=True,
    clarifying_question_en=f"Could you clarify what material '{transcript[:40]}' is made of—for example plastic, food waste, glass, or electronics?",
    clarifying_question_hi=f"क्या आप बता सकते हैं कि '{transcript[:40]}' किस चीज से बना है—जैसे प्लास्टिक, गीला कचरा, या इलेक्ट्रॉनिक?",
    clarifying_question_te=f"'{transcript[:40]}' దేనితో తయారైందో చెప్పగలరా—ప్లాస్టిక్, తడి చెత్త, లేదా ఎలక్ట్రానిక్స్?",
    confidence=0.25,
  )


def _compose_conversational_response(item: str, rule: WasteRule, lang: str) -> str:
  cat = rule.name[lang]
  do_text = rule.recommended_method[lang]
  avoid_text = rule.avoid_actions[lang]
  if lang == "hi-IN":
    facility_prompt = " क्या मैं आपके पास के कलेक्शन सेंटर दिखाऊँ?" if rule.requires_facility else ""
    return f"यह {cat} की श्रेणी में आता है। {do_text} सावधानी: {avoid_text}{facility_prompt}"
  if lang == "te-IN":
    facility_prompt = " మీకు దగ్గరలోని సేకరణ కేంద్రాలను చూపించమంటారా?" if rule.requires_facility else ""
    return f"ఇది {cat} వర్గంలోకి వస్తుంది. {do_text} జాగ్రత్త: {avoid_text}{facility_prompt}"
  facility_prompt = " Would you like to check nearby collection centres?" if rule.requires_facility else ""
  return f"Your {item} comes under {cat}. {do_text} {avoid_text}{facility_prompt}"


def analyze_waste_query(transcript: str, language_code: str, history: List[dict]) -> dict:
  api_key = os.getenv("GEMINI_API_KEY")
  model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

  extraction: Optional[WasteExtraction] = None
  if api_key and api_key != "your_gemini_api_key_here":
    try:
      client = genai.Client(api_key=api_key)
      context_lines = "\n".join(
        f"User: {h['user_transcript']} | Item: {h.get('identified_item')} ({h.get('category_slug')})"
        for h in history[-4:]
      )
      prompt = f"Preferred Language: {language_code}\nRecent Context:\n{context_lines or 'None'}\n\nCurrent User Query: {transcript}"
      resp = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=types.GenerateContentConfig(
          system_instruction=SYSTEM_PROMPT,
          response_mime_type="application/json",
          response_schema=WasteExtraction,
          temperature=0.1,
        ),
      )
      if resp.parsed:
        extraction = resp.parsed  # type: ignore
    except Exception:
      extraction = None

  if extraction is None:
    extraction = _fallback_match(transcript)

  lang = language_code if language_code in ("en-IN", "hi-IN", "te-IN") else "en-IN"
  if extraction.is_ambiguous or extraction.category_slug == "unknown" or extraction.category_slug not in VERIFIED_WASTE_KB:
    clarify_map = {
      "en-IN": extraction.clarifying_question_en or "Could you clarify what item you want to dispose of?",
      "hi-IN": extraction.clarifying_question_hi or "कृपया बताएं कि आप कौन-सी वस्तु का निपटान करना चाहते हैं?",
      "te-IN": extraction.clarifying_question_te or "మీరు ఏ వస్తువును పారవేయాలనుకుంటున్నారో దయచేసి స్పష్టం చేయండి.",
    }
    return {
      "needs_clarification": True,
      "identified_item": extraction.identified_item,
      "spoken_response": clarify_map[lang],
      "classification": None,
    }

  rule: WasteRule = VERIFIED_WASTE_KB[extraction.category_slug]
  return {
    "needs_clarification": False,
    "identified_item": extraction.identified_item,
    "material": extraction.material,
    "user_intent": extraction.user_intent,
    "spoken_response": _compose_conversational_response(extraction.identified_item, rule, lang),
    "classification": {
      "category_slug": rule.slug,
      "category_name": rule.name[lang],
      "category_name_en": rule.name["en-IN"],
      "subcategory": extraction.subcategory or rule.subcategory_default,
      "bin_color": rule.bin_color,
      "recommended_method": rule.recommended_method[lang],
      "avoid_actions": rule.avoid_actions[lang],
      "safety_precautions": rule.safety_precautions,
      "recycling_or_composting": rule.recycling_or_composting,
      "local_guidance": rule.local_guidance,
      "special_handling_required": rule.special_handling,
      "requires_special_facility": rule.requires_facility,
      "is_hazardous": rule.is_hazardous,
      "regulatory_source": rule.regulatory_source,
    },
  }
