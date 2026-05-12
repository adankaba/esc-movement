"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getTier, formatUSDT, pointsToUSDT } from "@/lib/utils";

type Tab = "weekly" | "alltime" | "groups";

const weeklyData = [
  { rank: 1, name: "Andi B.", points: 48200, members: 120 },
  { rank: 2, name: "Mirela S.", points: 41700, members: 87 },
  { rank: 3, name: "Dren K.", points: 36500, members: 72 },
  { rank: 4, name: "Fatima H.", points: 29800, members: 54 },
  { rank: 5, name: "Carlos R.", points: 24100, members: 38 },
  { rank: 6, name: "Yuki N.", points: 21300, members: 31 },
  { rank: 7, name: "Priya P.", points: 18700, members: 24 },
  { rank: 8, name: "Omar S.", points: 15200, members: 19 },
  { rank: 9, name: "Elena V.", points: 12900, members: 14 },
  { rank: 10, name: "Kofi B.", points: 10400, members: 8 },
];

const allTimeData = [
  { rank: 1, name: "Andi B.", points: 248200, members: 120 },
  { rank: 2, name: "Mirela S.", points: 191700, members: 87 },
  { rank: 3, name: "Dren K.", points: 156500, members: 72 },
  { rank: 4, name: "Carlos R.", points: 134100, members: 38 },
  { rank: 5, name: "Fatima H.", points: 119800, members: 54 },
  { rank: 6, name: "Priya P.", points: 98700, members: 24 },
  { rank: 7, name: "Yuki N.", points: 81300, members: 31 },
  { rank: 8, name: "Omar S.", points: 65200, members: 19 },
  { rank: 9, name: "Elena V.", points: 52900, members: 14 },
  { rank: 10, name: "Kofi B.", points: 40400, members: 8 },
];

const groupsData = [
  { rank: 1, name: "Andi's Crew", leader: "Andi B.", totalPoints: 548200, members: 120 },
  { rank: 2, name: "Balkan Squad", leader: "Mirela S.", totalPoints: 391700, members: 87 },
  { rank: 3, name: "Prishtina Team", leader: "Dren K.", totalPoints: 286500, members: 72 },
  { rank: 4, name: "Global Grind", leader: "Fatima H.", totalPoints: 219800, members: 54 },
  { rank: 5, name: "The Builders", leader: "Carlos R.", totalPoints: 164100, members: 38 },
  { rank: 6, name: "Tokyo Hustle", leader: "Yuki N.", totalPoints: 131300, members: 31 },
  { rank: 7, name: "Indiaplex", leader: "Priya P.", totalPoints: 98700, members: 24 },
  { rank: 8, name: "Cairo Earners", leader: "Omar S.", totalPoints: 85200, members: 19 },
  { rank: 9, name: "Kyiv Grind", leader: "Elena V.", totalPoints: 62900, members: 14 },
  { rank: 10, name: "Accra Stars", leader: "Kofi B.", totalPoints: 40400, members: 8 },
];

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>;
  if (rank === 2) return <span className="text-2xl">🥈</span>;
  if (rank === 3) return <span className="text-2xl">🥉</span>;
  return (
    <span className="w-8 h-8 rounded-full bg-[#F5F0E8] flex items-center justify-center text-sm font-bold text-[#6B6B6B]">
      {rank}
    </span>
  );
}

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>("weekly");

  const tabs: { key: Tab; label: string }[] = [
    { key: "weekly", label: "Weekly" },
    { key: "alltime", label: "All Time" },
    { key: "groups", label: "Top Groups" },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl sm:text-4xl font-black text-[#1A1A1A] mb-2">Leaderboard</h1>
            <p className="text-[#6B6B6B]">See who&apos;s earning the most USDT on ESC Movement.</p>
          </div>

          {/* Tabs */}
          <div className="flex bg-white rounded-xl p-1 border border-[#E8E0D0] shadow-sm mb-8">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 ${
                  activeTab === tab.key
                    ? "bg-[#FF6B2B] text-white shadow-sm"
                    : "text-[#6B6B6B] hover:text-[#1A1A1A]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Top 3 podium */}
          {activeTab !== "groups" && (
            <div className="grid grid-cols-3 gap-3 mb-8">
              {(activeTab === "weekly" ? weeklyData : allTimeData).slice(0, 3).map((entry, i) => {
                const tier = getTier(entry.members);
                const heights = ["h-28", "h-20", "h-16"];
                return (
                  <div key={entry.rank} className={`bg-white rounded-2xl border border-[#E8E0D0] shadow-sm flex flex-col items-center justify-end pt-4 ${heights[i]}`} style={{ paddingBottom: "16px" }}>
                    <div className="text-2xl mb-1">{i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}</div>
                    <div className="font-bold text-sm text-[#1A1A1A] truncate px-2 max-w-full text-center">{entry.name}</div>
                    <div
                      className="text-xs font-bold px-2 py-0.5 rounded-full mt-1"
                      style={{ backgroundColor: `${tier.color}20`, color: tier.color }}
                    >
                      {tier.name}
                    </div>
                    <div className="text-xs text-[#FF6B2B] font-semibold mt-1">{formatUSDT(pointsToUSDT(entry.points))}</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full list */}
          <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden">
            {activeTab === "weekly" && weeklyData.map((entry, i) => {
              const tier = getTier(entry.members);
              return (
                <div
                  key={entry.rank}
                  className={`flex items-center gap-4 px-6 py-4 ${i < weeklyData.length - 1 ? "border-b border-[#E8E0D0]" : ""} ${i === 0 ? "bg-[#FFF8F5]" : ""} hover:bg-[#FAFAF8] transition-colors`}
                >
                  <div className="w-8 flex items-center justify-center flex-shrink-0">
                    <RankIcon rank={entry.rank} />
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#F5F0E8] flex items-center justify-center font-bold text-sm text-[#FF6B2B] flex-shrink-0">
                    {entry.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[#1A1A1A] text-sm">{entry.name}</div>
                    <div
                      className="inline-block text-xs font-bold px-2 py-0.5 rounded-full mt-0.5"
                      style={{ backgroundColor: `${tier.color}20`, color: tier.color }}
                    >
                      {tier.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#1A1A1A]">{entry.points.toLocaleString()} pts</div>
                    <div className="text-xs font-semibold text-[#FF6B2B]">{formatUSDT(pointsToUSDT(entry.points))}</div>
                  </div>
                </div>
              );
            })}

            {activeTab === "alltime" && allTimeData.map((entry, i) => {
              const tier = getTier(entry.members);
              return (
                <div
                  key={entry.rank}
                  className={`flex items-center gap-4 px-6 py-4 ${i < allTimeData.length - 1 ? "border-b border-[#E8E0D0]" : ""} ${i === 0 ? "bg-[#FFF8F5]" : ""} hover:bg-[#FAFAF8] transition-colors`}
                >
                  <div className="w-8 flex items-center justify-center flex-shrink-0">
                    <RankIcon rank={entry.rank} />
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#F5F0E8] flex items-center justify-center font-bold text-sm text-[#FF6B2B] flex-shrink-0">
                    {entry.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[#1A1A1A] text-sm">{entry.name}</div>
                    <div
                      className="inline-block text-xs font-bold px-2 py-0.5 rounded-full mt-0.5"
                      style={{ backgroundColor: `${tier.color}20`, color: tier.color }}
                    >
                      {tier.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#1A1A1A]">{entry.points.toLocaleString()} pts</div>
                    <div className="text-xs font-semibold text-[#FF6B2B]">{formatUSDT(pointsToUSDT(entry.points))}</div>
                  </div>
                </div>
              );
            })}

            {activeTab === "groups" && groupsData.map((group, i) => (
              <div
                key={group.rank}
                className={`flex items-center gap-4 px-6 py-4 ${i < groupsData.length - 1 ? "border-b border-[#E8E0D0]" : ""} ${i === 0 ? "bg-[#FFF8F5]" : ""} hover:bg-[#FAFAF8] transition-colors`}
              >
                <div className="w-8 flex items-center justify-center flex-shrink-0">
                  <RankIcon rank={group.rank} />
                </div>
                <div className="w-9 h-9 rounded-full bg-[#F5F0E8] flex items-center justify-center font-bold text-sm text-[#FF6B2B] flex-shrink-0">
                  {group.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[#1A1A1A] text-sm">{group.name}</div>
                  <div className="text-xs text-[#6B6B6B]">Led by {group.leader} · {group.members} members</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-sm text-[#1A1A1A]">{group.totalPoints.toLocaleString()} pts</div>
                  <div className="text-xs font-semibold text-[#FF6B2B]">{formatUSDT(pointsToUSDT(group.totalPoints))}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
