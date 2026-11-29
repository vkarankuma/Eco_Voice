import React from "react";
import { AlertTriangle, CheckCircle2, MapPin, PlusCircle, ShieldAlert, Volume2 } from "lucide-react";
import { VoiceTurnResponse } from "../types";

interface Props {
  result: VoiceTurnResponse;
  onLogActivity: (categorySlug: string, itemLabel: string) => void;
  onOpenCentres: (wasteType: string) => void;
  onRepeatSpeech: () => void;
  loggedMessage: string | null;
}

export const WasteResultCard: React.FC<Props> = ({
  result,
  onLogActivity,
  onOpenCentres,
  onRepeatSpeech,
  loggedMessage,
}) => {
  const c = result.classification;
  if (result.needs_clarification || !c) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-900">Need a quick clarification</h3>
            <p className="text-amber-800 mt-1">{result.spoken_response}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-50 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            {c.bin_color}
          </span>
          <h2 className="text-xl font-bold text-forest-900 mt-2">{c.category_name}</h2>
          <p className="text-sm text-gray-500">
            Identified: <span className="font-medium text-gray-800">{result.identified_item}</span> · {c.subcategory}
          </p>
        </div>
        <button
          onClick={onRepeatSpeech}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-sm font-medium"
        >
          <Volume2 className="w-4 h-4" /> Repeat
        </button>
      </div>

      {c.is_hazardous && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-red-900 text-sm">
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span><strong>Special Handling Required:</strong> {c.safety_precautions}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-emerald-50/60 rounded-2xl p-4">
          <h4 className="font-semibold text-forest-800 flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> What to Do
          </h4>
          <p className="text-sm text-gray-700 mt-1.5 leading-relaxed">{c.recommended_method}</p>
        </div>
        <div className="bg-rose-50/60 rounded-2xl p-4">
          <h4 className="font-semibold text-rose-900 flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 text-rose-600" /> What to Avoid
          </h4>
          <p className="text-sm text-gray-700 mt-1.5 leading-relaxed">{c.avoid_actions}</p>
        </div>
      </div>

      <div className="text-xs text-gray-600 bg-ecobg rounded-xl p-3 space-y-1">
        <p><strong>Recycling / Composting:</strong> {c.recycling_or_composting}</p>
        <p><strong>Local Guidance:</strong> {c.local_guidance} ({c.regulatory_source})</p>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          onClick={() => onLogActivity(c.category_slug, result.identified_item)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 text-white hover:bg-forest-900 text-sm font-semibold transition"
        >
          <PlusCircle className="w-4 h-4" /> Record Segregation (+10 Eco-Points)
        </button>
        {c.requires_special_facility && (
          <button
            onClick={() => onOpenCentres(c.category_slug)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-sm font-semibold transition"
          >
            <MapPin className="w-4 h-4" /> Find Authorized Collection Centre
          </button>
        )}
      </div>

      {loggedMessage && <p className="text-xs text-emerald-700 font-medium">{loggedMessage}</p>}
    </div>
  );
};
