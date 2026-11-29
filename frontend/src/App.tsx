import React, { useCallback, useEffect, useState } from "react";
import { Leaf, Mic, MapPin, BarChart3, Award, Settings } from "lucide-react";
import { ActivitySummaryResponse, LanguageCode, UserProfile } from "./types";
import {
  deleteAllUserData,
  fetchActivitySummary,
  fetchUserProfile,
  logSegregationActivity,
  saveUserProfile,
} from "./api/client";
import { VoiceHome } from "./components/VoiceHome";
import { CollectionLocator } from "./components/CollectionLocator";
import { ActivityDashboard } from "./components/ActivityDashboard";
import { RewardsLeaderboard } from "./components/RewardsLeaderboard";
import { ProfileSettings } from "./components/ProfileSettings";

type Tab = "voice" | "centres" | "activity" | "rewards" | "settings";

export default function App() {
  const [tab, setTab] = useState<Tab>("voice");
  const [profile, setProfile] = useState<UserProfile>({
    display_name: "My Household",
    preferred_language: "en-IN",
    city: "",
    pin_code: "",
    consent_store_history: true,
  });
  const [centreWasteFilter, setCentreWasteFilter] = useState("e_waste");
  const [activityData, setActivityData] = useState<ActivitySummaryResponse | null>(null);
  const [loggedMessage, setLoggedMessage] = useState<string | null>(null);
  const [userId] = useState("demo-household-1");
  const [sessionId] = useState(() => crypto.randomUUID());

  const refreshActivity = useCallback(async () => {
    try {
      const data = await fetchActivitySummary(userId);
      setActivityData(data);
    } catch {
      /* Backend offline during initial load */
    }
  }, [userId]);

  useEffect(() => {
    refreshActivity();
    fetchUserProfile(userId)
      .then((p) => setProfile(p))
      .catch(() => {});
  }, [refreshActivity, userId]);

  const handleLogActivity = async (slug: string, itemLabel: string) => {
    try {
      await logSegregationActivity({ user_id: userId, category_slug: slug, item_label: itemLabel });
      setLoggedMessage("Segregation activity recorded (self-reported). +10 Eco-Points!");
      await refreshActivity();
    } catch {
      setLoggedMessage("Unable to reach backend to save activity right now.");
    }
  };

  const handleSaveProfile = async (updated: UserProfile) => {
    await saveUserProfile(userId, updated);
    setProfile(updated);
  };

  const handleDeleteData = async () => {
    await deleteAllUserData(userId, sessionId);
    setLoggedMessage(null);
    await refreshActivity();
  };

  return (
    <div className="min-h-screen bg-ecobg text-gray-900 flex flex-col">
      <header className="bg-white/90 backdrop-blur border-b border-emerald-100 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <button onClick={() => setTab("voice")} className="flex items-center gap-2.5 text-left">
            <div className="w-10 h-10 rounded-2xl bg-forest-800 text-white flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-forest-900 leading-tight">EcoVoice</div>
              <div className="text-[11px] text-emerald-700 font-medium">Speak. Segregate. Sustain.</div>
            </div>
          </button>
          <div className="flex items-center gap-1 bg-emerald-50 p-1 rounded-xl border border-emerald-100">
            {(
              [
                { code: "en-IN", label: "EN" },
                { code: "hi-IN", label: "हिन्दी" },
                { code: "te-IN", label: "తెలుగు" },
              ] as const
            ).map((l) => (
              <button
                key={l.code}
                onClick={() => setProfile((p) => ({ ...p, preferred_language: l.code as LanguageCode }))}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  profile.preferred_language === l.code
                    ? "bg-forest-800 text-white shadow-sm"
                    : "text-forest-800 hover:bg-emerald-100"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 pb-24">
        {tab === "voice" && (
          <VoiceHome
            userId={userId}
            sessionId={sessionId}
            language={profile.preferred_language}
            saveHistory={profile.consent_store_history}
            dailySummary={{
              today_count: activityData?.summary.today_count || 0,
              streak_days: activityData?.summary.streak_days || 0,
            }}
            onLogActivity={handleLogActivity}
            onOpenCentres={(wt = "e_waste") => {
              setCentreWasteFilter(wt);
              setTab("centres");
            }}
            loggedMessage={loggedMessage}
          />
        )}
        {tab === "centres" && <CollectionLocator initialWasteType={centreWasteFilter} />}
        {tab === "activity" && <ActivityDashboard data={activityData} />}
        {tab === "rewards" && <RewardsLeaderboard data={activityData} householdName={profile.display_name} />}
        {tab === "settings" && (
          <ProfileSettings
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onDeleteAllData={handleDeleteData}
          />
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-emerald-100 z-20">
        <div className="max-w-5xl mx-auto flex justify-around py-2">
          {(
            [
              { id: "voice", label: "Voice", icon: Mic },
              { id: "centres", label: "Centres", icon: MapPin },
              { id: "activity", label: "Activity", icon: BarChart3 },
              { id: "rewards", label: "Rewards", icon: Award },
              { id: "settings", label: "Settings", icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-xs font-medium ${
                  active ? "text-forest-800 font-semibold" : "text-gray-500"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "text-emerald-600" : ""}`} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
