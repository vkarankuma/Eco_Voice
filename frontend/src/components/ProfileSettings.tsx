import React, { useEffect, useState } from "react";
import { Save, Trash2, CheckCircle2 } from "lucide-react";
import { LanguageCode, UserProfile } from "../types";

interface Props {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
  onDeleteAllData: () => Promise<void>;
}

export const ProfileSettings: React.FC<Props> = ({ profile, onSaveProfile, onDeleteAllData }) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await onSaveProfile(form);
      setStatusMsg("Profile and language preferences saved.");
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-5 max-w-xl">
      <h2 className="text-xl font-bold text-forest-900">Profile, Language & Privacy</h2>
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Household / Display Name</label>
        <input
          type="text"
          required
          value={form.display_name}
          onChange={(e) => setForm({ ...form, display_name: e.target.value })}
          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">Voice Assistant Language</label>
        <select
          value={form.preferred_language}
          onChange={(e) => setForm({ ...form, preferred_language: e.target.value as LanguageCode })}
          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
        >
          <option value="en-IN">English (India)</option>
          <option value="hi-IN">हिन्दी (Hindi)</option>
          <option value="te-IN">తెలుగు (Telugu)</option>
        </select>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">City (Optional)</label>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="e.g., Hyderabad"
            className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">PIN Code (Optional)</label>
          <input
            type="text"
            value={form.pin_code}
            onChange={(e) => setForm({ ...form, pin_code: e.target.value })}
            placeholder="e.g., 500081"
            className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={form.consent_store_history}
          onChange={(e) => setForm({ ...form, consent_store_history: e.target.checked })}
          className="mt-1 rounded text-emerald-600"
        />
        <span>Save text transcripts for follow-up context (raw voice audio is never recorded or stored).</span>
      </label>
      {statusMsg && (
        <p className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-4 h-4" /> {statusMsg}
        </p>
      )}
      {errorMsg && <p className="text-xs text-rose-600 font-medium">{errorMsg}</p>}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 disabled:opacity-50 text-white text-sm font-semibold"
        >
          <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Settings"}
        </button>
        <button
          type="button"
          onClick={onDeleteAllData}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-sm font-semibold"
        >
          <Trash2 className="w-4 h-4" /> Delete My History & Logs
        </button>
      </div>
    </form>
  );
};
