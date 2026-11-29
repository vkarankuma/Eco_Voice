import os
import uuid
from datetime import date, datetime, timezone
from typing import Optional
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from ai_engine import analyze_waste_query
from knowledge_base import VERIFIED_WASTE_KB

load_dotenv()

app = FastAPI(title="EcoVoice API", version="1.0.0")
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
  CORSMiddleware,
  allow_origins=[o.strip() for o in allowed_origins],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)

SESSIONS_HISTORY: dict[str, list[dict]] = {}
ACTIVITY_LOGS: dict[str, list[dict]] = {}
USER_PROFILES: dict[str, dict] = {}


class VoiceQueryRequest(BaseModel):
  user_id: str = Field(default="demo-household-1")
  session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
  transcript: str = Field(min_length=1, max_length=600)
  language_code: str = Field(default="en-IN", pattern="^(en-IN|hi-IN|te-IN)$")
  save_history: bool = True


class ActivityLogRequest(BaseModel):
  user_id: str = Field(default="demo-household-1")
  category_slug: str
  item_label: str = Field(min_length=1, max_length=120)
  verification_type: str = Field(default="self_reported", pattern="^(self_reported|verified_drop_off)$")


class ProfileUpdateRequest(BaseModel):
  display_name: str = Field(min_length=1, max_length=100)
  preferred_language: str = Field(pattern="^(en-IN|hi-IN|te-IN)$")
  city: Optional[str] = ""
  pin_code: Optional[str] = ""
  consent_store_history: bool = True


@app.get("/api/health")
def health_check():
  return {"status": "ok", "service": "EcoVoice API"}


@app.post("/api/voice/query")
def process_voice_query(payload: VoiceQueryRequest):
  history = SESSIONS_HISTORY.get(payload.session_id, [])
  result = analyze_waste_query(
    transcript=payload.transcript,
    language_code=payload.language_code,
    history=history,
  )
  if payload.save_history:
    record = {
      "id": str(uuid.uuid4()),
      "session_id": payload.session_id,
      "language_code": payload.language_code,
      "user_transcript": payload.transcript,
      "identified_item": result.get("identified_item"),
      "category_slug": result["classification"]["category_slug"] if result.get("classification") else None,
      "assistant_response": result["spoken_response"],
      "created_at": datetime.now(timezone.utc).isoformat(),
    }
    SESSIONS_HISTORY.setdefault(payload.session_id, []).append(record)
  return {"session_id": payload.session_id, "transcript": payload.transcript, **result}


@app.get("/api/conversations/{session_id}")
def get_conversation_history(session_id: str):
  return {"session_id": session_id, "messages": SESSIONS_HISTORY.get(session_id, [])}


@app.get("/api/centres/nearby")
async def get_nearby_collection_centres(
  lat: Optional[float] = Query(default=None, ge=-90, le=90),
  lng: Optional[float] = Query(default=None, ge=-180, le=180),
  query_location: Optional[str] = Query(default=None),
  waste_type: str = Query(default="all"),
):
  resolved_lat, resolved_lng = lat, lng
  resolved_label = None
  async with httpx.AsyncClient(timeout=12.0, headers={"User-Agent": "EcoVoice-India-App/1.0"}) as client:
    if (resolved_lat is None or resolved_lng is None) and query_location:
      nom_resp = await client.get(
        "https://nominatim.openstreetmap.org/search",
        params={"q": f"{query_location}, India", "format": "json", "limit": 1},
      )
      if nom_resp.status_code == 200 and nom_resp.json():
        hit = nom_resp.json()[0]
        resolved_lat = float(hit["lat"])
        resolved_lng = float(hit["lon"])
        resolved_label = hit.get("display_name")

    if resolved_lat is None or resolved_lng is None:
      raise HTTPException(status_code=400, detail="Provide GPS coordinates or a valid Indian area / PIN code.")

    overpass_q = f"""
    [out:json][timeout:10];
    (
      node["amenity"="recycling"](around:10000,{resolved_lat},{resolved_lng});
      way["amenity"="recycling"](around:10000,{resolved_lat},{resolved_lng});
      node["amenity"="waste_disposal"]["waste"~"electronic|batteries|hazardous"](around:10000,{resolved_lat},{resolved_lng});
    );
    out center 25;
    """
    centres = []
    overpass_error = False
    try:
      ov_resp = await client.post("https://overpass-api.de/api/interpreter", data={"data": overpass_q})
      if ov_resp.status_code == 200:
        for el in ov_resp.json().get("elements", []):
          tags = el.get("tags", {})
          c_lat = el.get("lat") or el.get("center", {}).get("lat")
          c_lng = el.get("lon") or el.get("center", {}).get("lon")
          if c_lat is None or c_lng is None:
            continue
          supported = [k.replace("recycling:", "") for k, v in tags.items() if k.startswith("recycling:") and v == "yes"]
          if not supported:
            supported = ["dry_recyclables_check_on_site"]
          if waste_type in ("e_waste", "battery_waste"):
            if not any(t in supported for t in ("batteries", "electrical_appliances", "small_appliances")):
              continue
          centres.append({
            "id": f"osm-{el['id']}",
            "name": tags.get("name") or "Community Recycling Point (OpenStreetMap)",
            "address": ", ".join(filter(None, [tags.get("addr:street"), tags.get("addr:suburb"), tags.get("addr:city")])) or "Address not listed in OpenStreetMap",
            "latitude": c_lat,
            "longitude": c_lng,
            "supported_waste_types": supported,
            "contact_phone": tags.get("phone") or tags.get("contact:phone") or "Not listed",
            "verification_status": "unverified_community",
            "verification_label": "OpenStreetMap Community Listing (Confirm before visiting)",
          })
      else:
        overpass_error = True
    except Exception:
      overpass_error = True

  return {
    "search_center": {"lat": resolved_lat, "lng": resolved_lng, "label": resolved_label},
    "centres": centres,
    "verified_notice": "No CPCB-verified municipal/EPR facility is in our verified database for this query. Always confirm authorization on official CPCB portals for e-waste and batteries.",
    "official_portals": [
      {"name": "CPCB E-Waste EPR Portal", "url": "https://eprewastecpcb.in/"},
      {"name": "CPCB Battery Waste EPR Portal", "url": "https://eprbattery.cpcb.gov.in/"},
    ],
    "data_unavailable": overpass_error,
  }


@app.post("/api/activity")
def log_waste_activity(payload: ActivityLogRequest):
  if payload.category_slug not in VERIFIED_WASTE_KB:
    raise HTTPException(status_code=400, detail="Invalid waste category.")
  points = 15 if payload.verification_type == "verified_drop_off" else 10
  entry = {
    "id": str(uuid.uuid4()),
    "user_id": payload.user_id,
    "category_slug": payload.category_slug,
    "category_name": VERIFIED_WASTE_KB[payload.category_slug].name["en-IN"],
    "item_label": payload.item_label,
    "verification_type": payload.verification_type,
    "points_awarded": points,
    "logged_at": datetime.now(timezone.utc).isoformat(),
  }
  ACTIVITY_LOGS.setdefault(payload.user_id, []).insert(0, entry)
  return entry


@app.get("/api/activity/{user_id}")
def get_user_activity(user_id: str):
  logs = ACTIVITY_LOGS.get(user_id, [])
  today_str = date.today().isoformat()
  today_count = sum(1 for l in logs if l["logged_at"].startswith(today_str))
  total_points = sum(l["points_awarded"] for l in logs)
  unique_days = sorted({l["logged_at"][:10] for l in logs}, reverse=True)
  streak = len(unique_days) if unique_days and unique_days[0] == today_str else 0
  category_counts: dict[str, int] = {}
  for l in logs:
    category_counts[l["category_slug"]] = category_counts.get(l["category_slug"], 0) + 1
  badges = []
  if len(logs) >= 1:
    badges.append({"code": "first_sort", "title": "First Sort", "description": "Logged your first segregation check"})
  if any(l["category_slug"] in ("battery_waste", "e_waste") for l in logs):
    badges.append({"code": "toxin_guardian", "title": "Toxin Guardian", "description": "Kept hazardous e-waste/batteries out of household bins"})
  if total_points >= 50:
    badges.append({"code": "eco_habit", "title": "50 Eco-Points", "description": "Consistent self-reported segregation"})
  return {
    "logs": logs,
    "summary": {
      "today_count": today_count,
      "total_logged": len(logs),
      "total_points": total_points,
      "streak_days": streak,
      "disclaimer": "Metrics reflect self-reported household segregation actions, not verified municipal recycling tonnage.",
    },
    "category_distribution": category_counts,
    "badges": badges,
  }


@app.get("/api/profile/{user_id}")
def get_profile(user_id: str):
  return USER_PROFILES.get(user_id, {
    "display_name": "My Household",
    "preferred_language": "en-IN",
    "city": "",
    "pin_code": "",
    "consent_store_history": True,
  })


@app.put("/api/profile/{user_id}")
def update_profile(user_id: str, payload: ProfileUpdateRequest):
  USER_PROFILES[user_id] = payload.model_dump()
  return {"user_id": user_id, **USER_PROFILES[user_id]}


@app.delete("/api/privacy/data/{user_id}")
def delete_user_data(user_id: str, session_id: Optional[str] = None):
  ACTIVITY_LOGS.pop(user_id, None)
  if session_id:
    SESSIONS_HISTORY.pop(session_id, None)
  return {"deleted": True, "message": "Your activity logs and conversation history have been permanently deleted."}
