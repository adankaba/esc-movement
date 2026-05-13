"use client";

import { useState } from "react";
import { Medal, TrendingUp, Users } from "lucide-react";
import { pointsToUSDT, formatUSDT, getTier } from "@/lib/utils";

/* ── Mock data ── */
const weeklyUsers = [
  { name: "Sofia L.",   pts: 8400, country: "AL" },
  { name: "Raj M.",     pts: 7200, country: "IN" },
  { name: "Amina K.",   pts: 6800, country: "KS" },
  { name: "Dren K.",    pts: 5900, country: "AL" },
  { name: "Chen W.",    pts: 5200, country: "CN" },
  { name: "Maria G.",   pts: 4800, country: "ES" },
  { name: "Tariq F.",   pts: 4400, country: "EG" },
  { name: "Lena B.",    pts: 3900, country: "DE" },
  { name: "Yusuf A.",   pts: 3500, country: "NG" },
  { name: "Priya N.",   pts: 3100, country: "IN" },
  { name: "Omar T.",    pts: 2800, country: "MA" },
  { name: "Ines C.",    pts: 2600, country: "PT" },
];

const allTimeUsers = [
  { name: "Raj M.",     pts: 48200, country: "IN" },
  { name: "Sofia L.",   pts: 44700, country: "AL" },
  { name: "Chen W.",    pts: 39100, country: "CN" },
  { name: "Amina K.",   pts: 35800, country: "KS" },
  { name: "Dren K.",    pts: 31200, country: "AL" },
  { name: "Tariq F.",   pts: 28900, country: "EG" },
  { name: "Maria G.",   pts: 25400, country: "ES" },
  { name: "Lena B.",    pts: 22700, country: "DE" },
  { name: "Priya N.",   pts: 19300, country: "IN" },
  { name: "Yusuf A.",   pts: 17100, country: "NG" },
  { name: "Omar T.",    pts: 15600, country: "MA" },
  { name: "Ines C.",    pts: 14200, country: "PT" },
];

const topGroups = [
  { leader: "Raj M.",   members: 84, weeklyPts: 52000, tier: "Legend" },
  { leader: "Sofia L.", members: 61, weeklyPts: 43200, tier: "Legend" },
  { leader: "Chen W.",  members: 47, weeklyPts: 31800, tier: "Elite" },
  { leader: "Amina K.", members: 29, weeklyPts: 24100, tier: "Leader" },
  { leader: "Dren K.",  members: 18, weeklyPts: 19300, tier: "Leader" },
  { leader: "Tariq F.", members: 11, weeklyPts: 14200, tier: "Builder" },
  { leader: "Maria G.", members: 7,  weeklyPts: 9800,  tier: "Builder" },
  { leader: "Lena B.",  members: 4,  weeklyPts: 5600,  tier: "Starter" },
];

type Tab = "weekly" | "alltime" | "groups";

const medalColor = (i: number) =>
  i === 0 ? "#FFD700" : i === 1 ? "#C0C0C0" : "#CD7F32";

const tierColor = (name: string) =>
  getTier(
    name === "Legend" ? 100 :
    name === "Elite"  ? 50  :
    name === "Leader" ? 20  :
    name === "Builder"? 5   : 0
  ).color;

function Podium({ users }: { users: typeof weeklyUsers }) {
  const top = users.slice(0, 3);
  const order = [1, 0, 2]; // 2nd, 1st, 3rd
  const heights = [88, 112, 72];

  return (
    <div className="flex items-end justify-center gap-3 mb-8 mt-4">
      {order.map((idx) => {
        const u = top[idx];
        const h = heights[idx];
        return (
          <div key={idx} className="flex flex-col items-center gap-2">
            {/* Medal */}
            <Medal size={20} style={{ color: medalColor(idx) }} />
            {/* Avatar */}
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center font-black text-lg text-white shrink-0"
              style={{ backgroundColor: medalColor(idx) }}
            >
              {u.name[0]}
            </div>
            <div className="text-xs font-bold text-[#1A1A1A] text-center max-w-[72px] truncate">{u.name}</div>
            <div className="text-xs text-[#FF6B2B] font-semibold">{u.pts.toLocaleString()} pts</div>
            {/* Podium bar */}
            <div
              className="w-20 rounded-t-xl flex items-center justify-center"
              style={{ height: h, backgroundColor: idx === 0 ? "#FFD700" : idx === 1 ? "#C0C0C0" : "#CD7F32" }}
            >
              <span className="text-white font-black text-xl">#{idx + 1}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function LeaderboardPage() {
  const [tab, setTab] = useState<Tab>("weekly");

  const users = tab === "weekly" ? weeklyUsers : allTimeUsers;

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#1A1A1A]">Leaderboard</h1>
          <p className="text-[#6B6B6B] mt-1">The top earners on ESC Movement.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-[#F5F0E8] p-1 rounded-xl mb-8">
          {([
            { key: "weekly",  label: "This Week" },
            { key: "alltime", label: "All Time" },
            { key: "groups",  label: "Top Groups" },
          ] as { key: Tab; label: string }[]).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={[
                "flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150",
                tab === key
                  ? "bg-white text-[#FF6B2B] shadow-sm"
                  : "text-[#6B6B6B] hover:text-[#1A1A1A]",
              ].join(" ")}
            >
              {label}
            </button>
          ))}
        </div>

        {/* User tabs */}
        {tab !== "groups" && (
          <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden">
            {/* Podium top 3 */}
            <div className="px-6 pt-6 border-b border-[#F5F0E8]">
              <Podium users={users} />
            </div>

            {/* Full list (positions 4+) */}
            <div className="divide-y divide-[#F5F0E8]">
              {users.slice(3).map((u, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-8 text-center font-bold text-[#6B6B6B] text-sm shrink-0">
                    #{i + 4}
                  </div>
                  <div className="w-9 h-9 bg-[#F5F0E8] rounded-full flex items-center justify-center font-bold text-sm text-[#FF6B2B] shrink-0">
                    {u.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-[#1A1A1A] truncate">{u.name}</div>
                    <div className="text-xs text-[#6B6B6B]">{u.country}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#1A1A1A]">{u.pts.toLocaleString()} pts</div>
                    <div className="text-xs text-[#FF6B2B]">{formatUSDT(pointsToUSDT(u.pts))} USDT</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Groups tab */}
        {tab === "groups" && (
          <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden">
            <div className="divide-y divide-[#F5F0E8]">
              {topGroups.map((g, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-8 text-center font-bold text-[#6B6B6B] text-sm shrink-0">
                    #{i + 1}
                  </div>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0"
                    style={{ backgroundColor: tierColor(g.tier) }}
                  >
                    {g.leader[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-[#1A1A1A] truncate">{g.leader}&apos;s Group</div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Users size={11} className="text-[#6B6B6B]" />
                      <span className="text-xs text-[#6B6B6B]">{g.members} members</span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1"
                        style={{ backgroundColor: `${tierColor(g.tier)}22`, color: tierColor(g.tier) }}
                      >
                        {g.tier}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#1A1A1A]">{g.weeklyPts.toLocaleString()} pts</div>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      <TrendingUp size={11} className="text-[#FF6B2B]" />
                      <span className="text-xs text-[#FF6B2B]">this week</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
