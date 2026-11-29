import React from "react";
import { Award, Users, Flame } from "lucide-react";
import { ActivitySummaryResponse } from "../types";

export const RewardsLeaderboard: React.FC<{ data: ActivitySummaryResponse | null; householdName: string }> = ({
  data,
  householdName,
}) => {
  const householdPoints = data?.summary.total_points || 0;
  const streak = data?.summary.streak_days || 0;
  const weeklyGoalPct = Math.min(100, Math.round(((data?.summary.total_logged || 0) / 7) * 100));
  const demoNeighbours = [
    { name: "Flat B-204 (Demo Household)", points: 70, streak: 5 },
    { name: "Flat A-102 (Demo Household)", points: 40, streak: 3 },
  ];
  const board = [
    { name: `${householdName} (You)`, points: householdPoints, streak, isSelf: true },
    ...demoNeighbours.map((n) => ({ ...n, isSelf: false })),
  ].sort((a, b) => b.points - a.points);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-forest-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-emerald-600" /> Weekly Habit Progress
          </h2>
          <span className="text-sm font-bold text-emerald-700">{weeklyGoalPct}% of 7-item goal</span>
        </div>
        <div className="w-full bg-emerald-50 h-3 rounded-full overflow-hidden">
          <div className="bg-emerald-600 h-full rounded-full transition-all" style={{ width: `${weeklyGoalPct}%` }} />
        </div>
        <p className="text-xs text-gray-500">
          Self-reported segregation logs build daily consistency and do not represent verified municipal recycling weights.
        </p>
      </div>
      <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
        <h2 className="text-lg font-bold text-forest-900 mb-3">Achievement Badges</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {(data?.badges || []).map((b) => (
            <div key={b.code} className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
              <Award className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm text-forest-900">{b.title}</div>
                <div className="text-xs text-gray-600">{b.description}</div>
              </div>
            </div>
          ))}
          {(!data || data.badges.length === 0) && (
            <p className="text-sm text-gray-500">Record your first segregation activity to unlock achievement badges.</p>
          )}
        </div>
      </div>
      <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-bold text-forest-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" /> Household Community Board
          </h2>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900">
            Sample Neighbours = DEMO DATA
          </span>
        </div>
        <div className="space-y-2">
          {board.map((row, idx) => (
            <div
              key={row.name}
              className={`rounded-2xl p-4 border flex items-center justify-between ${
                row.isSelf ? "bg-emerald-50 border-emerald-300" : "bg-ecobg border-emerald-100"
              }`}
            >
              <div>
                <span className="font-bold text-forest-900 mr-2">#{idx + 1}</span>
                <span className="font-semibold text-sm text-forest-900">{row.name}</span>
                <span className="text-xs text-gray-500 ml-2">({row.streak}d streak)</span>
              </div>
              <span className="font-bold text-sm text-emerald-700">{row.points} Eco-Points</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
