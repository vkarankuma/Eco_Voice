from dataclasses import dataclass
from typing import Dict, List


@dataclass(frozen=True)
class WasteRule:
  slug: str
  name: Dict[str, str]
  bin_color: str
  subcategory_default: str
  recommended_method: Dict[str, str]
  avoid_actions: Dict[str, str]
  safety_precautions: str
  recycling_or_composting: str
  local_guidance: str
  special_handling: bool
  requires_facility: bool
  is_hazardous: bool
  regulatory_source: str
  keywords: List[str]


VERIFIED_WASTE_KB: Dict[str, WasteRule] = {
  "wet_waste": WasteRule(
    slug="wet_waste",
    name={"en-IN": "Wet Waste (Biodegradable)", "hi-IN": "गीला कचरा (जैविक)", "te-IN": "తడి చెత్త (జీవ వ్యర్థాలు)"},
    bin_color="Green Bin",
    subcategory_default="Kitchen & Garden Organics",
    recommended_method={
      "en-IN": "Put it in the Green wet-waste bin or compost it at home using a terracotta khamba or aerobic composter.",
      "hi-IN": "इसे हरे गीले कचरे के डिब्बे में डालें या घर पर कम्पोस्ट खाद बनाने के लिए उपयोग करें।",
      "te-IN": "దీనిని ఆకుపచ్చ తడి చెత్త డబ్బాలో వేయండి లేదా ఇంట్లో కంపోస్ట్ ఎరువుగా మార్చండి.",
    },
    avoid_actions={
      "en-IN": "Do not wrap wet waste in plastic bags before handing it to municipal collectors.",
      "hi-IN": "गीले कचरे को प्लास्टिक की थैली में बांधकर न दें।",
      "te-IN": "తడి చెత్తను ప్లాస్టిక్ కవర్లలో కట్టి మున్సిపల్ సిబ్బందికి ఇవ్వకండి.",
    },
    safety_precautions="Keep covered to prevent pests and odour; drain excess liquid first.",
    recycling_or_composting="Highly suitable for home composting, community bio-methanation, or municipal compost.",
    local_guidance="Hand over daily to your municipal wet-waste stream (Green Bin) under SWM Rules 2016.",
    special_handling=False,
    requires_facility=False,
    is_hazardous=False,
    regulatory_source="Solid Waste Management Rules, 2016 (MoEF&CC India)",
    keywords=["vegetable", "peel", "fruit", "food", "leftover", "tea", "coffee", "flower", "kitchen", "leaf", "compost"],
  ),
  "dry_waste": WasteRule(
    slug="dry_waste",
    name={"en-IN": "Dry Waste", "hi-IN": "सूखा कचरा", "te-IN": "పొడి చెత్త"},
    bin_color="Blue Bin",
    subcategory_default="Clean Non-Biodegradable Dry Waste",
    recommended_method={
      "en-IN": "Keep it clean and dry, then place it in the Blue dry-waste bin for municipal collection or kabadiwala sorting.",
      "hi-IN": "इसे साफ और सूखा रखकर नीले सूखे कचरे के डिब्बे में डालें।",
      "te-IN": "దీనిని శుభ్రంగా మరియు పొడిగా ఉంచి నీలం పొడి చెత్త డబ్బాలో వేయండి.",
    },
    avoid_actions={
      "en-IN": "Do not mix with wet food scraps or liquids, as contamination ruins recyclability.",
      "hi-IN": "इसे गीले कचरे या तरल पदार्थों के साथ न मिलाएं।",
      "te-IN": "తడి ఆహార వ్యర్థాలతో కలపకండి.",
    },
    safety_precautions="Ensure containers are empty and dry before storing.",
    recycling_or_composting="Sorted at Dry Waste Collection Centres (DWCC) or Material Recovery Facilities (MRF).",
    local_guidance="Hand over via Blue Bin / Dry Waste Collection Centre.",
    special_handling=False,
    requires_facility=False,
    is_hazardous=False,
    regulatory_source="Solid Waste Management Rules, 2016",
    keywords=["foil", "tetrapak", "rubber", "thermocol", "cloth", "rag", "wood", "dry"],
  ),
  "recyclable_waste": WasteRule(
    slug="recyclable_waste",
    name={"en-IN": "Recyclable Waste", "hi-IN": "रीसायकल योग्य कचरा", "te-IN": "రీసైకిల్ చేయదగిన చెత్త"},
    bin_color="Blue Bin / Dry Waste Collection Centre",
    subcategory_default="Clean Metals, Packaging & Mixed Recyclables",
    recommended_method={
      "en-IN": "Rinse and dry the item, then put it in the Blue bin or give it directly to an authorized recycler or kabadiwala.",
      "hi-IN": "सामान को धोकर सुखाएं और नीले डिब्बे या अधिकृत कबाड़ीवाले को दें।",
      "te-IN": "దీనిని కడిగి ఆరబెట్టి నీలం డబ్బాలో వేయండి లేదా అధీకృత రీసైక్లర్‌కు ఇవ్వండి.",
    },
    avoid_actions={
      "en-IN": "Never crush pressurized aerosol cans or burn recyclable packaging.",
      "hi-IN": "दबाव वाले डिब्बों को न कुचलें और कचरे को कभी न जलाएं।",
      "te-IN": "దీనిని కాల్చకండి లేదా తడి చెత్తలో కలపకండి.",
    },
    safety_precautions="Rinse food tins to avoid sharp-edge injuries during sorting.",
    recycling_or_composting="High recovery value through aluminium, tin, and clean packaging recyclers.",
    local_guidance="Drop at your apartment Dry Waste Collection Centre (DWCC) or local kabadiwala.",
    special_handling=False,
    requires_facility=False,
    is_hazardous=False,
    regulatory_source="Solid Waste Management Rules, 2016",
    keywords=["tin", "can", "aluminium", "metal", "steel", "jar", "recycle", "recyclable"],
  ),
  "plastic_waste": WasteRule(
    slug="plastic_waste",
    name={"en-IN": "Plastic Waste", "hi-IN": "प्लास्टिक कचरा", "te-IN": "ప్లాస్టిక్ చెత్త"},
    bin_color="Blue Bin (Dry / Plastic Stream)",
    subcategory_default="Rigid & Flexible Household Plastics",
    recommended_method={
      "en-IN": "Wash out milk or food residue, let it dry completely, and put it in your Blue dry-waste bin for plastic recycling.",
      "hi-IN": "दूध या खाने का पैकेट धोकर पूरी तरह सुखाएं और नीले सूखे कचरे के डिब्बे में डालें।",
      "te-IN": "పాల ప్యాకెట్ లేదా ప్లాస్టిక్‌ను శుభ్రంగా కడిగి ఆరబెట్టిన తర్వాత నీలం పొడి చెత్త డబ్బాలో వేయండి.",
    },
    avoid_actions={
      "en-IN": "Do not throw soiled, wet milk pouches into wet waste, and never burn plastic.",
      "hi-IN": "गंदे या गीले प्लास्टिक पैकेट को गीले कचरे में न डालें और प्लास्टिक को कभी न जलाएं।",
      "te-IN": "కడగకుండా తడి చెత్తలో వేయకండి మరియు ప్లాస్టిక్‌ను ఎప్పుడూ కాల్చకండి.",
    },
    safety_precautions="Clean and dry flexible pouches (like milk packets) so recyclers accept them cleanly.",
    recycling_or_composting="Rigid PET/HDPE bottles recycle easily; clean LDPE milk packets are accepted by DWCCs and EPR recyclers.",
    local_guidance="Store clean dry pouches in a separate bag inside your Blue bin.",
    special_handling=False,
    requires_facility=False,
    is_hazardous=False,
    regulatory_source="Plastic Waste Management Rules, 2016",
    keywords=["plastic", "milk packet", "pouch", "bottle", "pet", "wrapper", "polythene", "container", "bag"],
  ),
  "paper_waste": WasteRule(
    slug="paper_waste",
    name={"en-IN": "Paper & Cardboard Waste", "hi-IN": "कागज और गत्ते का कचरा", "te-IN": "కాగితం మరియు కార్డ్‌బోర్డ్ వ్యర్థాలు"},
    bin_color="Blue Bin / Paper Recycling",
    subcategory_default="Newspapers, Cardboard & Office Paper",
    recommended_method={
      "en-IN": "Flatten cardboard boxes, keep paper dry, and put in the Blue bin or hand over to a paper recycler.",
      "hi-IN": "गत्ते के डिब्बों को मोड़कर चपटा करें, कागज को सूखा रखें और नीले डिब्बे या रद्दी वाले को दें।",
      "te-IN": "కార్డ్‌బోర్డ్ డబ్బాలను మడతపెట్టి, కాగితాన్ని పొడిగా ఉంచి నీలం డబ్బాలో వేయండి లేదా పేపర్ రీసైక్లర్‌కు ఇవ్వండి.",
    },
    avoid_actions={
      "en-IN": "Do not include oil-soaked pizza boxes or wet soiled tissues—greasy paper cannot be recycled.",
      "hi-IN": "तेल लगे पिज्जा बॉक्स या गंदे टिश्यू पेपर को रीसायकल वाले कागज में न मिलाएं।",
      "te-IN": "నూనె అంటిన పిజ్జా బాక్స్‌లు లేదా తడి టిష్యూలను రీసైకిల్ కాగితంలో కలపకండి.",
    },
    safety_precautions="Remove plastic tape from shipping cartons before recycling.",
    recycling_or_composting="Clean paper recycles into pulp; clean unbleached shredded paper can also compost as browns.",
    local_guidance="Bundle dry newspapers/cartons for local raddiwala or DWCC.",
    special_handling=False,
    requires_facility=False,
    is_hazardous=False,
    regulatory_source="Solid Waste Management Rules, 2016",
    keywords=["paper", "newspaper", "cardboard", "carton", "book", "magazine", "box", "envelope"],
  ),
  "glass_waste": WasteRule(
    slug="glass_waste",
    name={"en-IN": "Glass Waste", "hi-IN": "कांच का कचरा", "te-IN": "గాజు వ్యర్థాలు"},
    bin_color="Blue Bin (Separately Wrapped & Labelled)",
    subcategory_default="Bottles, Jars & Broken Glass",
    recommended_method={
      "en-IN": "Wrap broken glass tightly in thick newspaper or a cardboard box, label it Broken Glass, and hand it separately to the dry-waste collector.",
      "hi-IN": "टूटे हुए कांच को मोटे अखबार या गत्ते में अच्छी तरह लपेटें, उस पर टूटा कांच लिखें और सूखे कचरे वाले को अलग से दें।",
      "te-IN": "పగిలిన గాజు ముక్కలను మందపాటి న్యూస్‌పేపర్ లేదా కార్డ్‌బోర్డ్‌లో గట్టిగా చుట్టి, పగిలిన గాజు అని రాసి పొడి చెత్త సేకరించేవారికి విడిగా ఇవ్వండి.",
    },
    avoid_actions={
      "en-IN": "Never put loose broken glass inside thin plastic bags or wet waste—it injures sanitation workers.",
      "hi-IN": "खुले टूटे कांच को पतली पन्नी या गीले कचरे में कभी न डालें, इससे सफाई कर्मचारियों को चोट लग सकती है।",
      "te-IN": "పగిలిన గాజును విడిగా ప్లాస్టిక్ కవర్‌లో లేదా తడి చెత్తలో వేయకండి, పారిశుధ్య కార్మికులకు గాయాలవుతాయి.",
    },
    safety_precautions="Wear thick gloves or use a broom/dustpan; never pick up fine glass shards with bare hands.",
    recycling_or_composting="Intact glass bottles and jars are 100% recyclable; CFL/tubelights are e-waste, not regular glass.",
    local_guidance="Hand wrapped sharp glass directly to collection staff.",
    special_handling=True,
    requires_facility=False,
    is_hazardous=False,
    regulatory_source="SWM Rules 2016 – Safe Handling of Sharps & Glass",
    keywords=["glass", "broken glass", "mirror", "jar", "tumbler", "shard", "window"],
  ),
  "e_waste": WasteRule(
    slug="e_waste",
    name={"en-IN": "E-Waste (Electronic Waste)", "hi-IN": "ई-कचरा (इलेक्ट्रॉनिक कचरा)", "te-IN": "ఈ-వ్యర్థాలు (ఎలక్ట్రానిక్ చెత్త)"},
    bin_color="Authorized E-Waste Collection Centre",
    subcategory_default="Phones, Chargers, Cables, Bulbs & Appliances",
    recommended_method={
      "en-IN": "Keep it separate from household bins, wipe personal data if it is a phone or laptop, and drop it at an authorized e-waste collection centre.",
      "hi-IN": "इसे घरेलू कचरे से अलग रखें, फोन/लैपटॉप का डेटा मिटाएं और केवल अधिकृत ई-वेस्ट कलेक्शन सेंटर पर जमा करें।",
      "te-IN": "దీనిని ఇంటి చెత్త నుండి వేరుగా ఉంచి, ఫోన్ అయితే డేటాను తొలగించి, అధీకృత ఈ-వేస్ట్ సేకరణ కేంద్రానికి ఇవ్వండి.",
    },
    avoid_actions={
      "en-IN": "Never throw electronics in regular wet/dry bins, burn cables, or dismantle CFL/LED bulbs at home.",
      "hi-IN": "इलेक्ट्रॉनिक सामान को सामान्य कचरे में न फेंकें, न ही घर पर तोड़ें या जलाएं।",
      "te-IN": "ఎలక్ట్రానిక్ వస్తువులను సాధారణ చెత్త డబ్బాలో వేయకండి మరియు ఇంట్లో విడదీయకండి లేదా కాల్చకండి.",
    },
    safety_precautions="Contains toxic heavy metals (lead, mercury in CFLs, cadmium) and recoverable precious metals.",
    recycling_or_composting="Only authorized recyclers under CPCB EPR can safely recover metals and neutralize toxins.",
    local_guidance="Use the Collection Centre Locator or check brand EPR take-back portals on eprewastecpcb.in.",
    special_handling=True,
    requires_facility=True,
    is_hazardous=True,
    regulatory_source="E-Waste (Management) Rules, 2022 (CPCB)",
    keywords=["phone", "mobile", "laptop", "charger", "cable", "earphone", "tv", "cfl", "tubelight", "led", "electronics", "e-waste", "keyboard", "mouse", "appliance"],
  ),
  "battery_waste": WasteRule(
    slug="battery_waste",
    name={"en-IN": "Battery Waste", "hi-IN": "बैटरी कचरा", "te-IN": "బ్యాటరీ వ్యర్థాలు"},
    bin_color="Authorized Battery Collection Facility",
    subcategory_default="Lithium-Ion, Button Cell & AA/AAA Batteries",
    recommended_method={
      "en-IN": "Keep used batteries separate in a cool dry container, tape over exposed terminals, and take them to an authorized battery collection facility.",
      "hi-IN": "पुरानी बैटरी को अलग सूखे डिब्बे में रखें, खुले टर्मिनल पर टेप लगाएं और अधिकृत बैटरी कलेक्शन सेंटर पर ही जमा करें।",
      "te-IN": "వాడిన బ్యాటరీలను విడిగా పొడి డబ్బాలో ఉంచి, టెర్మినల్స్‌పై టేప్ వేసి, అధీకృత బ్యాటరీ సేకరణ కేంద్రానికి తీసుకెళ్లండి.",
    },
    avoid_actions={
      "en-IN": "Never put batteries in regular household bins, and never puncture, crush, or incinerate them.",
      "hi-IN": "बैटरी को सामान्य घरेलू कचरे में बिल्कुल न डालें और इसे छेदें, कुचलें या आग में न फेंकें।",
      "te-IN": "బ్యాటరీలను సాధారణ ఇంటి చెత్తలో వేయకండి; వాటిని పగలగొట్టడం, నలపడం లేదా మంటల్లో వేయడం చేయకండి.",
    },
    safety_precautions="Tape terminals with non-conductive tape to prevent short-circuit fire hazards.",
    recycling_or_composting="Authorized battery recyclers recover lithium, cobalt, nickel, and lead under BWM Rules 2022.",
    local_guidance="Drop at authorized battery dealers or CPCB-registered recyclers (eprbattery.cpcb.gov.in).",
    special_handling=True,
    requires_facility=True,
    is_hazardous=True,
    regulatory_source="Battery Waste Management Rules, 2022 (CPCB)",
    keywords=["battery", "cell", "lithium", "powerbank", "power bank", "button cell", "inverter battery", "aa", "aaa"],
  ),
  "domestic_hazardous": WasteRule(
    slug="domestic_hazardous",
    name={"en-IN": "Domestic Hazardous Waste", "hi-IN": "घरेलू खतरनाक कचरा", "te-IN": "ఇంటి ప్రమాదకర వ్యర్థాలు"},
    bin_color="Red / Black Hazardous Stream",
    subcategory_default="Chemicals, Paints, Expired Medicines & Sharps",
    recommended_method={
      "en-IN": "Keep in the original sealed container, store away from children, and hand over separately to your municipality's domestic hazardous waste stream.",
      "hi-IN": "इसे मूल बंद डिब्बे में अलग रखें और नगर निगम के घरेलू खतरनाक कचरा संग्रहण को अलग से सौंपें।",
      "te-IN": "అసలు సీల్ చేసిన డబ్బాలోనే విడిగా ఉంచి, మున్సిపల్ ప్రమాదకర వ్యర్థాల సేకరణ సిబ్బందికి విడిగా అందించండి.",
    },
    avoid_actions={
      "en-IN": "Never pour paints, pesticides, or chemicals down drains, and never mix syringes or expired medicines with regular household waste.",
      "hi-IN": "पेंट, कीटनाशक या रसायनों को नाली में न बहाएं और सुई/दवाइयों को सामान्य कचरे में न मिलाएं।",
      "te-IN": "పెయింట్, రసాయనాలు లేదా పురుగుమందులను సింక్‌లో పోయకండి; సిరంజిలు లేదా మందులను సాధారణ చెత్తలో కలపకండి.",
    },
    safety_precautions="Keep chemicals tightly sealed; place needles in a rigid puncture-proof container.",
    recycling_or_composting="Requires specialized incineration or secure treatment—never compost.",
    local_guidance="Check your Municipal Corporation's Red-Bin / Domestic Hazardous Waste schedule.",
    special_handling=True,
    requires_facility=True,
    is_hazardous=True,
    regulatory_source="Solid Waste Management Rules, 2016 (Schedule I)",
    keywords=["paint", "thinner", "pesticide", "insecticide", "bleach", "acid", "medicine", "tablet", "syringe", "needle", "thermometer", "mercury", "chemical"],
  ),
  "sanitary_waste": WasteRule(
    slug="sanitary_waste",
    name={"en-IN": "Sanitary Waste", "hi-IN": "सैनिटरी कचरा", "te-IN": "శానిటరీ వ్యర్థాలు"},
    bin_color="Red Bin / Wrapped & Marked Paper Pouch",
    subcategory_default="Sanitary Pads, Diapers & Soiled Bandages",
    recommended_method={
      "en-IN": "Wrap sanitary pads or diapers securely in newspaper or a disposal pouch, mark clearly, and hand over in the separate sanitary stream.",
      "hi-IN": "सैनिटरी पैड या डायपर को अखबार या पेपर बैग में अच्छी तरह लपेटें, लाल निशान लगाएं और अलग सैनिटरी कचरे के साथ दें।",
      "te-IN": "శానిటరీ ప్యాడ్లు లేదా డైపర్లను న్యూస్‌పేపర్ లేదా పేపర్ పౌచ్‌లో గట్టిగా చుట్టి విడిగా శానిటరీ చెత్తలో ఇవ్వండి.",
    },
    avoid_actions={
      "en-IN": "Never flush pads, wipes, or diapers down toilets, and never mix them with wet or recyclable dry waste.",
      "hi-IN": "सैनिटरी पैड या डायपर को कभी टॉयलेट में फ्लश न करें और न ही गीले/सूखे कचरे में मिलाएं।",
      "te-IN": "శానిటరీ ప్యాడ్లు లేదా డైపర్లను టాయిలెట్‌లో ఫ్లష్ చేయకండి మరియు తడి/పొడి చెత్తలో కలపకండి.",
    },
    safety_precautions="Secure wrapping protects sanitation workers from biohazard exposure.",
    recycling_or_composting="Processed via scientific disposal; reusable cloth pads or cups reduce waste.",
    local_guidance="Hand over in wrapped marked pouches under SWM Rules 2016.",
    special_handling=True,
    requires_facility=False,
    is_hazardous=False,
    regulatory_source="Solid Waste Management Rules, 2016 (Rule 15 & 17)",
    keywords=["pad", "sanitary", "diaper", "napkin", "tampon", "bandage", "cotton", "mask", "wipe"],
  ),
}
