import { ActivitySummaryResponse, LanguageCode, UserProfile, VoiceTurnResponse } from "../types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export async function sendVoiceQuery(params: {
  user_id: string;
  session_id: string;
  transcript: string;
  language_code: LanguageCode;
  save_history: boolean;
}): Promise<VoiceTurnResponse> {
  const res = await fetch(`${API_BASE}/api/voice/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Unable to classify waste item right now.");
  return res.json();
}

export async function fetchNearbyCentres(params: {
  lat?: number;
  lng?: number;
  query_location?: string;
  waste_type?: string;
}) {
  const search = new URLSearchParams();
  if (params.lat !== undefined) search.set("lat", String(params.lat));
  if (params.lng !== undefined) search.set("lng", String(params.lng));
  if (params.query_location) search.set("query_location", params.query_location);
  if (params.waste_type) search.set("waste_type", params.waste_type);

  const res = await fetch(`${API_BASE}/api/centres/nearby?${search.toString()}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch collection centres.");
  }
  return res.json();
}

export async function logSegregationActivity(params: {
  user_id: string;
  category_slug: string;
  item_label: string;
}) {
  const res = await fetch(`${API_BASE}/api/activity`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...params, verification_type: "self_reported" }),
  });
  if (!res.ok) throw new Error("Could not log activity.");
  return res.json();
}

export async function fetchActivitySummary(userId: string): Promise<ActivitySummaryResponse> {
  const res = await fetch(`${API_BASE}/api/activity/${userId}`);
  if (!res.ok) throw new Error("Could not load waste activity.");
  return res.json();
}

export async function fetchUserProfile(userId: string): Promise<UserProfile> {
  const res = await fetch(`${API_BASE}/api/profile/${userId}`);
  if (!res.ok) throw new Error("Could not load profile.");
  return res.json();
}

export async function saveUserProfile(userId: string, profile: UserProfile) {
  const res = await fetch(`${API_BASE}/api/profile/${userId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  if (!res.ok) throw new Error("Could not save profile settings.");
  return res.json();
}

export async function deleteAllUserData(userId: string, sessionId: string) {
  const res = await fetch(
    `${API_BASE}/api/privacy/data/${userId}?session_id=${encodeURIComponent(sessionId)}`,
    { method: "DELETE" }
  );
  if (!res.ok) throw new Error("Deletion failed.");
  return res.json();
}
