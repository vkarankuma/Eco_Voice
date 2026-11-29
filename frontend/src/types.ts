export type LanguageCode = "en-IN" | "hi-IN" | "te-IN";

export type VoiceState =
  | "idle"
  | "requesting_permission"
  | "listening"
  | "confirming"
  | "processing"
  | "speaking"
  | "error";

export interface ClassificationDetail {
  category_slug: string;
  category_name: string;
  category_name_en: string;
  subcategory: string;
  bin_color: string;
  recommended_method: string;
  avoid_actions: string;
  safety_precautions: string;
  recycling_or_composting: string;
  local_guidance: string;
  special_handling_required: boolean;
  requires_special_facility: boolean;
  is_hazardous: boolean;
  regulatory_source: string;
}

export interface VoiceTurnResponse {
  session_id: string;
  transcript: string;
  needs_clarification: boolean;
  identified_item: string;
  spoken_response: string;
  classification: ClassificationDetail | null;
}

export interface CollectionCentre {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  supported_waste_types: string[];
  contact_phone: string;
  verification_status: "verified_municipal" | "verified_cpcb" | "unverified_community" | "demo_data";
  verification_label: string;
}

export interface ActivitySummaryResponse {
  logs: {
    id: string;
    category_slug: string;
    category_name: string;
    item_label: string;
    verification_type: "self_reported" | "verified_drop_off";
    points_awarded: number;
    logged_at: string;
  }[];
  summary: {
    today_count: number;
    total_logged: number;
    total_points: number;
    streak_days: number;
    disclaimer: string;
  };
  category_distribution: Record<string, number>;
  badges: { code: string; title: string; description: string }[];
}

export interface UserProfile {
  display_name: string;
  preferred_language: LanguageCode;
  city: string;
  pin_code: string;
  consent_store_history: boolean;
}
