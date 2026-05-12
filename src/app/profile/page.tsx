"use client";

import { useAppUser } from "@/lib/use-app-user";
import Navbar from "@/components/Navbar";
import { getTier, pointsToUSDT, formatUSDT } from "@/lib/utils";
import { Users, DollarSign, Calendar, Award, TrendingUp } from "lucide-react";

const mockProfile = {
  points: 12450,
  totalPointsEarned: 48200,
  groupSize: 4,
  leaderboardRank: 9,
  memberSince: "December 2024",
};

export default function ProfilePage() {
  const { user } = useAppUser();
  const tier = getTier(mockProfile.groupSize);
  const usdt = pointsToUSDT(mockProfile.points);
  const totalUsdt = pointsToUSDT(mockProfile.totalPointsEarned);

  const displayName = user?.fullName || "Alex Johnson";
  const email = user?.primaryEmailAddress?.emailAddress || "alex@example.com";
  const initials = displayName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">

          {/* Profile header card */}
          <div className="bg-white rounded-2xl p-8 border border-[#E8E0D0] shadow-sm mb-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[#FF6B2B] flex items-center justify-center text-white text-2xl font-black mx-auto mb-4">
              {user?.imageUrl
                ? <img src={user.imageUrl} alt={displayName} className="w-20 h-20 rounded-full object-cover" />
                : initials
              }
            </div>
            <h1 className="text-2xl font-black text-[#1A1A1A] mb-1">{displayName}</h1>
            <p className="text-[#6B6B6B] text-sm mb-4">{email}</p>

            {/* Tier badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm" style={{ backgroundColor: `${tier.color}20`, color: tier.color }}>
              <Award size={16} />
              {tier.name} Tier
            </div>

            {tier.name === "Legend" && (
              <div className="mt-3 text-sm text-[#FFD700] font-semibold">👑 Legend — Highest tier achieved!</div>
            )}
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center mb-3">
                <DollarSign size={20} className="text-[#FF6B2B]" />
              </div>
              <div className="text-xl font-black text-[#1A1A1A]">{mockProfile.points.toLocaleString()}</div>
              <div className="text-sm font-semibold text-[#FF6B2B]">{formatUSDT(usdt)}</div>
              <div className="text-xs text-[#6B6B6B] mt-1">Current balance</div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center mb-3">
                <TrendingUp size={20} className="text-[#FF6B2B]" />
              </div>
              <div className="text-xl font-black text-[#1A1A1A]">{mockProfile.totalPointsEarned.toLocaleString()}</div>
              <div className="text-sm font-semibold text-[#FF6B2B]">{formatUSDT(totalUsdt)}</div>
              <div className="text-xs text-[#6B6B6B] mt-1">Total earned (all time)</div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center mb-3">
                <Users size={20} className="text-[#FF6B2B]" />
              </div>
              <div className="text-xl font-black text-[#1A1A1A]">{mockProfile.groupSize}</div>
              <div className="text-sm font-semibold text-[#FF6B2B]">Rank #{mockProfile.leaderboardRank}</div>
              <div className="text-xs text-[#6B6B6B] mt-1">Group members</div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
              <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center mb-3">
                <Calendar size={20} className="text-[#FF6B2B]" />
              </div>
              <div className="text-base font-black text-[#1A1A1A]">{mockProfile.memberSince}</div>
              <div className="text-xs text-[#6B6B6B] mt-1">Member since</div>
            </div>
          </div>

          {/* Tier progress */}
          <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm mb-6">
            <h2 className="font-bold text-[#1A1A1A] mb-4">Tier Progress</h2>
            <div className="flex items-center justify-between mb-2">
              <div
                className="text-sm font-bold px-3 py-1 rounded-full"
                style={{ backgroundColor: `${tier.color}20`, color: tier.color }}
              >
                {tier.name}
              </div>
              <span className="text-sm text-[#6B6B6B]">{mockProfile.groupSize} member{mockProfile.groupSize !== 1 ? "s" : ""}</span>
            </div>
            <div className="w-full bg-[#F5F0E8] rounded-full h-2.5 mb-3">
              <div
                className="h-2.5 rounded-full"
                style={{
                  width: tier.max !== null
                    ? `${Math.min((mockProfile.groupSize - tier.min) / (tier.max + 1 - tier.min) * 100, 100)}%`
                    : "100%",
                  backgroundColor: tier.color,
                }}
              />
            </div>
            <div className="grid grid-cols-5 gap-1 mt-4">
              {["Starter\n0–4", "Builder\n5–19", "Leader\n20–49", "Elite\n50–99", "Legend\n100+"].map((t, i) => {
                const tierColors = ["#95A5A6", "#3498DB", "#2ECC71", "#9B59B6", "#FFD700"];
                const tierMins = [0, 5, 20, 50, 100];
                const reached = mockProfile.groupSize >= tierMins[i];
                return (
                  <div key={i} className="text-center">
                    <div
                      className="w-6 h-6 rounded-full mx-auto mb-1 flex items-center justify-center"
                      style={{ backgroundColor: reached ? tierColors[i] : "#E8E0D0" }}
                    >
                      {reached && <span className="text-white text-xs">✓</span>}
                    </div>
                    <div className="text-[10px] text-[#6B6B6B] whitespace-pre-line leading-tight">{t}</div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
