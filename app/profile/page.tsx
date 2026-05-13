"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getTier, pointsToUSDT, formatUSDT } from "@/lib/utils";
import {
  User, Mail, Copy, LogOut,
  TrendingUp, Users, Trophy, Calendar,
} from "lucide-react";
import { useState } from "react";

export default function ProfilePage() {
  const { user, isSignedIn, logout } = useAuth();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isSignedIn) router.replace("/login");
  }, [isSignedIn, router]);

  if (!isSignedIn || !user) return null;

  const tier       = getTier(user.groupSize ?? 0);
  const usdt       = pointsToUSDT(user.points);
  const joinedDate = "May 2025"; // mock

  const copyCode = async () => {
    await navigator.clipboard.writeText(user.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">

        {/* Avatar + name */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 bg-[#FF6B2B] rounded-full flex items-center justify-center mb-4 shadow-lg">
            <span className="text-white text-3xl font-black">{user.name[0]}</span>
          </div>
          <h1 className="text-2xl font-black text-[#1A1A1A]">{user.name}</h1>
          <p className="text-[#6B6B6B] text-sm mt-1">{user.email}</p>

          {/* Tier badge */}
          <div
            className="mt-3 px-4 py-1 rounded-full text-sm font-bold"
            style={{ backgroundColor: `${tier.color}22`, color: tier.color }}
          >
            {tier.name} Tier
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard icon={<TrendingUp size={18} className="text-[#FF6B2B]" />} label="Total Points" value={user.points.toLocaleString()} />
          <StatCard icon={<TrendingUp size={18} className="text-green-600" />} label="Total USDT" value={`${formatUSDT(usdt)} USDT`} highlight />
          <StatCard icon={<Users size={18} className="text-[#FF6B2B]" />} label="Group Size" value={`${user.groupSize ?? 0} members`} />
          <StatCard icon={<Trophy size={18} className="text-[#FFD700]" />} label="Leaderboard" value="#8 this week" />
        </div>

        {/* Details card */}
        <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden mb-6">
          <InfoRow icon={<User size={16} />}     label="Full Name"      value={user.name} />
          <InfoRow icon={<Mail size={16} />}     label="Email"          value={user.email} />
          <InfoRow icon={<Calendar size={16} />} label="Member Since"   value={joinedDate} />
        </div>

        {/* Referral code */}
        <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm mb-6">
          <div className="font-bold text-[#1A1A1A] mb-1">Your Referral Code</div>
          <p className="text-xs text-[#6B6B6B] mb-3">Share this code and earn 20% of what your friends earn</p>
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-[#F5F0E8] rounded-xl px-4 py-3">
              <span className="font-mono font-bold text-[#1A1A1A] tracking-widest text-sm">{user.referralCode}</span>
            </div>
            <button
              onClick={copyCode}
              className="flex items-center gap-1.5 bg-[#FF6B2B] text-white text-sm font-semibold px-4 py-3 rounded-xl hover:bg-[#e55a1f] transition-colors"
            >
              <Copy size={14} />
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        {/* Log out */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 border border-red-200 text-red-500 font-semibold py-3.5 rounded-xl hover:bg-red-50 transition-colors text-sm"
        >
          <LogOut size={16} />
          Log Out
        </button>

      </div>
    </div>
  );
}

function StatCard({ icon, label, value, highlight }: {
  icon: React.ReactNode; label: string; value: string; highlight?: boolean;
}) {
  return (
    <div className="bg-white rounded-xl p-4 border border-[#E8E0D0] shadow-sm">
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-xs text-[#6B6B6B]">{label}</span></div>
      <div className={`font-black text-base ${highlight ? "text-[#FF6B2B]" : "text-[#1A1A1A]"}`}>{value}</div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4 border-b border-[#F5F0E8] last:border-0">
      <div className="text-[#6B6B6B] shrink-0">{icon}</div>
      <div className="text-xs text-[#6B6B6B] w-24 shrink-0">{label}</div>
      <div className="font-semibold text-sm text-[#1A1A1A] truncate">{value}</div>
    </div>
  );
}
