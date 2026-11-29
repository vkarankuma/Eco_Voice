import React from "react";
import { ActivitySummaryResponse } from "../types";

export const ActivityDashboard: React.FC<{ data: ActivitySummaryResponse | null }> = ({ data }) => {
  if (!data) return <p className="text-sm text-gray-500">Loading waste activity...</p>;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-emerald-100">
          <div className="text-xs text-gray-500">Self-Reported Segregations</div>
          <div className="text-3xl font-bold text-forest-900 mt-1">{data.summary.total_logged}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-emerald-100">
          <div className="text-xs text-gray-500">Current Daily Streak</div>
          <div className="text-3xl font-bold text-emerald-600 mt-1">{data.summary.streak_days} days</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-emerald-100">
          <div className="text-xs text-gray-500">Eco-Points</div>
          <div className="text-3xl font-bold text-forest-800 mt-1">{data.summary.total_points}</div>
        </div>
      </div>
      <p className="text-xs bg-emerald-50 text-emerald-900 px-4 py-2.5 rounded-xl border border-emerald-200">
        Note: {data.summary.disclaimer}
      </p>
      <div className="bg-white rounded-2xl p-5 border border-emerald-100">
        <h3 className="font-semibold text-forest-900 mb-3">Category Distribution</h3>
        <div className="space-y-2">
          {Object.entries(data.category_distribution).map(([slug, count]) => (
            <div key={slug} className="flex items-center gap-3 text-sm">
              <span className="w-40 capitalize text-gray-700">{slug.replace("_", " ")}</span>
              <div className="flex-1 bg-emerald-50 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, (count / Math.max(1, data.summary.total_logged)) * 100)}%` }}
                />
              </div>
              <span className="font-semibold text-forest-900">{count}</span>
            </div>
          ))}
          {Object.keys(data.category_distribution).length === 0 && (
            <p className="text-xs text-gray-500">No activities logged yet. Ask EcoVoice about a waste item to begin.</p>
          )}
        </div>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-emerald-100">
        <h3 className="font-semibold text-forest-900 mb-3">Recent Disposal History</h3>
        <ul className="divide-y divide-gray-100">
          {data.logs.map((log) => (
            <li key={log.id} className="py-2.5 flex items-center justify-between text-sm">
              <div>
                <span className="font-medium text-gray-900">{log.item_label}</span>
                <span className="text-xs text-gray-500 ml-2">({log.category_name})</span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800">
                {log.verification_type === "self_reported" ? "Self-reported" : "Verified drop-off"} · +{log.points_awarded} pts
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
