"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import {
  Users,
  DollarSign,
  Play,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Ban,
  Eye,
  TrendingUp,
  Shield,
  Clock,
} from "lucide-react";
import { pointsToUSDT, formatUSDT, getTier } from "@/lib/utils";

type AdminTab = "live" | "cashouts" | "flagged" | "stats" | "security";

const liveWatchers = [
  { id: "u1", name: "Andi B.", adsToday: 48, ip: "185.12.x.x", status: "normal" },
  { id: "u2", name: "Mirela S.", adsToday: 45, ip: "92.43.x.x", status: "normal" },
  { id: "u3", name: "Unknown Bot", adsToday: 50, ip: "103.45.x.x", status: "suspicious" },
  { id: "u4", name: "Dren K.", adsToday: 32, ip: "82.100.x.x", status: "normal" },
];

const pendingCashouts = [
  { id: "c1", user: "Andi B.", points: 48200, usdt: 48.20, binanceId: "andi@email.com", requestedAt: "2026-05-01", status: "pending" },
  { id: "c2", user: "Mirela S.", points: 41700, usdt: 41.70, binanceId: "343983847", requestedAt: "2026-05-02", status: "pending" },
  { id: "c3", user: "Dren K.", points: 12900, usdt: 12.90, binanceId: "dren@email.com", requestedAt: "2026-05-03", status: "approved" },
];

const flaggedAccounts = [
  { id: "f1", name: "Unknown Bot", reason: "50 ads in < 10 minutes", adsToday: 50, ip: "103.45.x.x" },
  { id: "f2", name: "Spammer99", reason: "Direct API calls detected", adsToday: 50, ip: "45.89.x.x" },
];

const securityEvents = [
  { id: "s1", user: "Unknown Bot", event: "Rate limit hit", detail: "50 ads in 8 minutes", time: "14:23" },
  { id: "s2", user: "Spammer99", event: "Direct API abuse", detail: "Token reuse detected", time: "13:11" },
  { id: "s3", user: "Andi B.", event: "Login from new device", detail: "IP: 185.12.x.x", time: "12:05" },
  { id: "s4", user: "System", event: "Cashout cycle opened", detail: "May 2026", time: "08:00" },
];

const platformStats = {
  totalUsers: 1482,
  totalPointsEarned: 8240000,
  totalAdsWatched: 824000,
  totalUsdtPaid: 1247.50,
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("live");
  const [cashouts, setCashouts] = useState(pendingCashouts);
  const [flagged, setFlagged] = useState(flaggedAccounts);

  const tabs: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: "live", label: "Live Feed", icon: <Play size={15} /> },
    { key: "cashouts", label: "Cashouts", icon: <DollarSign size={15} /> },
    { key: "flagged", label: "Flagged", icon: <AlertTriangle size={15} /> },
    { key: "stats", label: "Stats", icon: <TrendingUp size={15} /> },
    { key: "security", label: "Security", icon: <Shield size={15} /> },
  ];

  const handleCashoutAction = (id: string, action: "approve" | "reject" | "mark_paid") => {
    setCashouts((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: action === "approve" ? "approved" : action === "mark_paid" ? "paid" : "rejected" }
          : c
      )
    );
  };

  const handleBanAccount = (id: string) => {
    setFlagged((prev) => prev.filter((f) => f.id !== id));
    alert("Account banned successfully.");
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-black text-[#1A1A1A]">Admin Panel</h1>
              <p className="text-[#6B6B6B] text-sm mt-1">ESC Movement — Operations Dashboard</p>
            </div>
            <div className="flex items-center gap-2 bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Live
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Users", value: platformStats.totalUsers.toLocaleString(), icon: <Users size={18} className="text-[#FF6B2B]" /> },
              { label: "Total Points Earned", value: (platformStats.totalPointsEarned / 1000000).toFixed(1) + "M", icon: <TrendingUp size={18} className="text-[#FF6B2B]" /> },
              { label: "Ads Watched", value: (platformStats.totalAdsWatched / 1000).toFixed(0) + "k", icon: <Play size={18} className="text-[#FF6B2B]" /> },
              { label: "USDT Paid Out", value: `$${platformStats.totalUsdtPaid.toFixed(2)}`, icon: <DollarSign size={18} className="text-[#FF6B2B]" /> },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl p-5 border border-[#E8E0D0] shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center">{stat.icon}</div>
                </div>
                <div className="text-xl font-black text-[#1A1A1A]">{stat.value}</div>
                <div className="text-xs text-[#6B6B6B] mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex bg-white rounded-xl p-1 border border-[#E8E0D0] shadow-sm mb-6 overflow-x-auto gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.key ? "bg-[#FF6B2B] text-white" : "text-[#6B6B6B] hover:text-[#1A1A1A]"
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.key === "flagged" && flagged.length > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{flagged.length}</span>
                )}
              </button>
            ))}
          </div>

          {/* ── LIVE FEED ── */}
          {activeTab === "live" && (
            <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E8E0D0] flex items-center justify-between">
                <h2 className="font-bold text-[#1A1A1A]">Users Watching Ads Now</h2>
                <span className="text-xs text-[#6B6B6B]">{liveWatchers.length} active</span>
              </div>
              {liveWatchers.map((w, i) => (
                <div
                  key={w.id}
                  className={`flex items-center gap-4 px-6 py-4 ${i < liveWatchers.length - 1 ? "border-b border-[#E8E0D0]" : ""} ${w.status === "suspicious" ? "bg-red-50" : ""}`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${w.status === "suspicious" ? "bg-red-500" : "bg-green-400"} animate-pulse`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#1A1A1A]">{w.name}</span>
                      {w.status === "suspicious" && (
                        <span className="text-[10px] bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">SUSPICIOUS</span>
                      )}
                    </div>
                    <div className="text-xs text-[#6B6B6B]">IP: {w.ip}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#1A1A1A]">{w.adsToday} / 50</div>
                    <div className="text-xs text-[#6B6B6B]">ads today</div>
                  </div>
                  {w.status === "suspicious" && (
                    <button
                      onClick={() => alert(`Review account: ${w.name}`)}
                      className="flex items-center gap-1 text-xs bg-red-100 text-red-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      <Eye size={12} /> Review
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── CASHOUTS ── */}
          {activeTab === "cashouts" && (
            <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E8E0D0]">
                <h2 className="font-bold text-[#1A1A1A]">Cashout Requests</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-xs text-[#6B6B6B] border-b border-[#E8E0D0]">
                      <th className="px-6 py-3 text-left font-semibold">User</th>
                      <th className="px-4 py-3 text-right font-semibold">Points</th>
                      <th className="px-4 py-3 text-right font-semibold">USDT</th>
                      <th className="px-4 py-3 text-left font-semibold">Binance ID</th>
                      <th className="px-4 py-3 text-left font-semibold">Date</th>
                      <th className="px-4 py-3 text-left font-semibold">Status</th>
                      <th className="px-6 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cashouts.map((c, i) => (
                      <tr key={c.id} className={`${i < cashouts.length - 1 ? "border-b border-[#E8E0D0]" : ""} hover:bg-[#FAFAF8]`}>
                        <td className="px-6 py-4 font-semibold text-sm text-[#1A1A1A]">{c.user}</td>
                        <td className="px-4 py-4 text-right text-sm">{c.points.toLocaleString()}</td>
                        <td className="px-4 py-4 text-right text-sm font-bold text-[#FF6B2B]">${c.usdt.toFixed(2)}</td>
                        <td className="px-4 py-4 text-sm text-[#6B6B6B] font-mono text-xs">{c.binanceId}</td>
                        <td className="px-4 py-4 text-sm text-[#6B6B6B]">{c.requestedAt}</td>
                        <td className="px-4 py-4">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                            c.status === "paid" ? "bg-green-100 text-green-700"
                            : c.status === "approved" ? "bg-blue-100 text-blue-700"
                            : c.status === "rejected" ? "bg-red-100 text-red-700"
                            : "bg-[#FFF8F5] text-[#FF6B2B]"
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {c.status === "pending" && (
                              <>
                                <button
                                  onClick={() => handleCashoutAction(c.id, "approve")}
                                  className="flex items-center gap-1 text-xs bg-green-100 text-green-700 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-green-200 transition-colors"
                                >
                                  <CheckCircle2 size={12} /> Approve
                                </button>
                                <button
                                  onClick={() => handleCashoutAction(c.id, "reject")}
                                  className="flex items-center gap-1 text-xs bg-red-100 text-red-600 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-red-200 transition-colors"
                                >
                                  <XCircle size={12} /> Reject
                                </button>
                              </>
                            )}
                            {c.status === "approved" && (
                              <button
                                onClick={() => handleCashoutAction(c.id, "mark_paid")}
                                className="flex items-center gap-1 text-xs bg-[#FF6B2B] text-white font-semibold px-2.5 py-1.5 rounded-lg hover:bg-[#e55a1f] transition-colors"
                              >
                                <DollarSign size={12} /> Mark Paid
                              </button>
                            )}
                            {c.status === "paid" && (
                              <span className="text-xs text-green-600 font-semibold">✓ Done</span>
                            )}
                            {c.status === "rejected" && (
                              <span className="text-xs text-red-500 font-semibold">Rejected</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── FLAGGED ── */}
          {activeTab === "flagged" && (
            <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E8E0D0]">
                <h2 className="font-bold text-[#1A1A1A]">Flagged & Suspicious Accounts</h2>
              </div>
              {flagged.length === 0 && (
                <div className="px-6 py-10 text-center text-[#6B6B6B] text-sm">
                  <Shield size={32} className="mx-auto mb-3 opacity-30" />
                  No flagged accounts at this time.
                </div>
              )}
              {flagged.map((f, i) => (
                <div key={f.id} className={`flex items-center gap-4 px-6 py-5 bg-red-50 ${i < flagged.length - 1 ? "border-b border-red-100" : ""}`}>
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <AlertTriangle size={20} className="text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-[#1A1A1A]">{f.name}</div>
                    <div className="text-xs text-red-600 mt-0.5">{f.reason}</div>
                    <div className="text-xs text-[#6B6B6B] mt-0.5">IP: {f.ip} · {f.adsToday} ads today</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => alert(`Reviewing: ${f.name}`)}
                      className="flex items-center gap-1 text-xs bg-white border border-[#E8E0D0] text-[#1A1A1A] font-semibold px-3 py-1.5 rounded-lg hover:bg-[#F5F0E8] transition-colors"
                    >
                      <Eye size={12} /> Review
                    </button>
                    <button
                      onClick={() => handleBanAccount(f.id)}
                      className="flex items-center gap-1 text-xs bg-red-500 text-white font-semibold px-3 py-1.5 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Ban size={12} /> Ban
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── STATS ── */}
          {activeTab === "stats" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
                <h2 className="font-bold text-[#1A1A1A] mb-5">Platform Overview</h2>
                <div className="space-y-4">
                  {[
                    { label: "Total Users Registered", value: platformStats.totalUsers.toLocaleString() },
                    { label: "Total Points Ever Earned", value: platformStats.totalPointsEarned.toLocaleString() },
                    { label: "Total Ads Watched", value: platformStats.totalAdsWatched.toLocaleString() },
                    { label: "Total USDT Paid Out", value: `$${platformStats.totalUsdtPaid.toFixed(2)}` },
                    { label: "Average Points Per User", value: Math.floor(platformStats.totalPointsEarned / platformStats.totalUsers).toLocaleString() },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between py-2 border-b border-[#E8E0D0] last:border-0">
                      <span className="text-sm text-[#6B6B6B]">{row.label}</span>
                      <span className="font-bold text-sm text-[#1A1A1A]">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm">
                <h2 className="font-bold text-[#1A1A1A] mb-5">Accounts Hitting Rate Limits Today</h2>
                <div className="space-y-3">
                  {liveWatchers.filter((w) => w.adsToday >= 48).map((w) => (
                    <div key={w.id} className={`flex items-center gap-3 p-3 rounded-xl ${w.status === "suspicious" ? "bg-red-50 border border-red-100" : "bg-[#FFF8F5] border border-[#FFB347]/20"}`}>
                      <div className={`w-2 h-2 rounded-full ${w.status === "suspicious" ? "bg-red-500" : "bg-[#FFB347]"}`} />
                      <span className="text-sm font-semibold text-[#1A1A1A] flex-1">{w.name}</span>
                      <span className="text-xs font-bold text-[#FF6B2B]">{w.adsToday}/50</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── SECURITY ── */}
          {activeTab === "security" && (
            <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E8E0D0]">
                <h2 className="font-bold text-[#1A1A1A]">Security Event Log</h2>
              </div>
              {securityEvents.map((e, i) => (
                <div key={e.id} className={`flex items-start gap-4 px-6 py-4 ${i < securityEvents.length - 1 ? "border-b border-[#E8E0D0]" : ""}`}>
                  <div className="w-8 h-8 bg-[#F5F0E8] rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Shield size={14} className="text-[#FF6B2B]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#1A1A1A]">{e.event}</span>
                    </div>
                    <div className="text-xs text-[#6B6B6B] mt-0.5">User: {e.user} · {e.detail}</div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[#6B6B6B]">
                    <Clock size={11} />
                    {e.time}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
