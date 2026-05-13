"use client";

import { useState } from "react";
import {
  Users, DollarSign, ShieldAlert, Activity,
  CheckCircle2, XCircle, Clock, Ban,
  TrendingUp, Zap,
} from "lucide-react";
import { formatUSDT } from "@/lib/utils";

/* ── Mock data ── */
const liveFeed = [
  { user: "Sofia L.",  action: "Watched ad #48",        pts: 10,  time: "2s ago" },
  { user: "Raj M.",    action: "Cashout requested",     pts: null, time: "14s ago" },
  { user: "Amina K.",  action: "Referred Dren K.",      pts: 2,   time: "31s ago" },
  { user: "Chen W.",   action: "Watched ad #50",        pts: 10,  time: "45s ago" },
  { user: "Tariq F.",  action: "Watched ad #12",        pts: 10,  time: "1m ago" },
  { user: "Maria G.",  action: "Account flagged: rapid clicks", pts: null, time: "2m ago", flagged: true },
];

const cashoutRequests = [
  { id: "C-001", user: "Raj M.",    usdt: 12.40, wallet: "raj.binance@mail.com",   status: "pending" },
  { id: "C-002", user: "Sofia L.",  usdt: 8.20,  wallet: "sofia.pay.id.12345",     status: "pending" },
  { id: "C-003", user: "Chen W.",   usdt: 5.10,  wallet: "chen.w@binance",         status: "approved" },
  { id: "C-004", user: "Amina K.",  usdt: 6.80,  wallet: "amina.kaba.pay@bmail",   status: "paid" },
];

const flaggedAccounts = [
  { user: "Maria G.",  reason: "Rapid click pattern — likely bot",    risk: "High" },
  { user: "Unknown#4", reason: "Multiple IPs used in same session",   risk: "High" },
  { user: "Priya N.",  reason: "Identical timestamps across 30 ads",  risk: "Medium" },
];

const securityLog = [
  { event: "Rate limit hit",    user: "Maria G.",   time: "2m ago",  level: "warn" },
  { event: "IP mismatch",       user: "Unknown#4",  time: "8m ago",  level: "danger" },
  { event: "Cashout submitted", user: "Raj M.",     time: "14s ago", level: "info" },
  { event: "Referral bonus",    user: "Amina K.",   time: "31s ago", level: "info" },
  { event: "Daily limit hit",   user: "Chen W.",    time: "45s ago", level: "info" },
];

type CashoutStatus = "pending" | "approved" | "paid" | "rejected";
type Tab = "live" | "cashouts" | "flagged" | "security";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("live");
  const [statuses, setStatuses] = useState<Record<string, CashoutStatus>>({
    "C-001": "pending",
    "C-002": "pending",
    "C-003": "approved",
    "C-004": "paid",
  });
  const [banned, setBanned] = useState<Set<string>>(new Set());

  const updateStatus = (id: string, s: CashoutStatus) =>
    setStatuses((prev) => ({ ...prev, [id]: s }));

  const ban = (user: string) => setBanned((prev) => new Set([...prev, user]));

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FF6B2B] rounded-xl flex items-center justify-center">
            <Zap size={20} color="white" fill="white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#1A1A1A]">Admin Panel</h1>
            <p className="text-sm text-[#6B6B6B]">Platform oversight &amp; management</p>
          </div>
        </div>

        {/* Platform stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MiniStat icon={<Users size={18} className="text-[#FF6B2B]" />}    label="Total Users"    value="1,247" />
          <MiniStat icon={<TrendingUp size={18} className="text-green-600" />} label="Pts Awarded Today" value="62,400" />
          <MiniStat icon={<DollarSign size={18} className="text-[#FF6B2B]" />} label="Pending Payouts" value="$32.50" />
          <MiniStat icon={<ShieldAlert size={18} className="text-red-500" />}  label="Flagged Accounts" value="3" danger />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-[#F5F0E8] p-1 rounded-xl mb-6">
          {([
            { key: "live",     label: "Live Feed" },
            { key: "cashouts", label: "Cashouts" },
            { key: "flagged",  label: "Flagged" },
            { key: "security", label: "Security Log" },
          ] as { key: Tab; label: string }[]).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={[
                "flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-150",
                tab === key ? "bg-white text-[#FF6B2B] shadow-sm" : "text-[#6B6B6B] hover:text-[#1A1A1A]",
              ].join(" ")}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Live Feed */}
        {tab === "live" && (
          <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm divide-y divide-[#F5F0E8]">
            {liveFeed.map((e, i) => (
              <div key={i} className={`flex items-center gap-4 px-5 py-4 ${e.flagged ? "bg-red-50" : ""}`}>
                <div className="w-9 h-9 bg-[#F5F0E8] rounded-full flex items-center justify-center font-bold text-sm text-[#FF6B2B] shrink-0">
                  {e.user[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-[#1A1A1A]">{e.user}</div>
                  <div className={`text-xs ${e.flagged ? "text-red-500 font-semibold" : "text-[#6B6B6B]"}`}>{e.action}</div>
                </div>
                <div className="text-right shrink-0">
                  {e.pts !== null && (
                    <div className="text-sm font-bold text-green-600">+{e.pts} pts</div>
                  )}
                  <div className="text-xs text-[#6B6B6B]">{e.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cashouts */}
        {tab === "cashouts" && (
          <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm divide-y divide-[#F5F0E8]">
            {cashoutRequests.map((c) => {
              const s = statuses[c.id];
              return (
                <div key={c.id} className="px-5 py-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-[#F5F0E8] rounded-full flex items-center justify-center font-bold text-sm text-[#FF6B2B] shrink-0">
                      {c.user[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-[#1A1A1A]">{c.user}</div>
                      <div className="text-xs text-[#6B6B6B] truncate">{c.wallet}</div>
                    </div>
                    <div className="font-black text-[#FF6B2B]">{formatUSDT(c.usdt)} USDT</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={s} />
                    <div className="flex-1" />
                    {s === "pending" && (
                      <>
                        <button onClick={() => updateStatus(c.id, "approved")}
                          className="flex items-center gap-1 text-xs font-semibold text-green-600 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors">
                          <CheckCircle2 size={13} /> Approve
                        </button>
                        <button onClick={() => updateStatus(c.id, "rejected")}
                          className="flex items-center gap-1 text-xs font-semibold text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
                          <XCircle size={13} /> Reject
                        </button>
                      </>
                    )}
                    {s === "approved" && (
                      <button onClick={() => updateStatus(c.id, "paid")}
                        className="flex items-center gap-1 text-xs font-semibold text-[#FF6B2B] border border-[#FF6B2B]/30 px-3 py-1.5 rounded-lg hover:bg-[#FF6B2B]/10 transition-colors">
                        <DollarSign size={13} /> Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Flagged accounts */}
        {tab === "flagged" && (
          <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm divide-y divide-[#F5F0E8]">
            {flaggedAccounts.map((f, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-5">
                <div className="w-9 h-9 bg-red-100 rounded-full flex items-center justify-center font-bold text-sm text-red-500 shrink-0">
                  {f.user[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-[#1A1A1A]">{f.user}</div>
                  <div className="text-xs text-[#6B6B6B]">{f.reason}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${f.risk === "High" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"}`}>
                    {f.risk}
                  </span>
                  {!banned.has(f.user) ? (
                    <button onClick={() => ban(f.user)}
                      className="flex items-center gap-1 text-xs font-semibold text-white bg-red-500 px-3 py-1.5 rounded-lg hover:bg-red-600 transition-colors">
                      <Ban size={12} /> Ban
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#6B6B6B] bg-[#F5F0E8] px-3 py-1.5 rounded-lg">Banned</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Security log */}
        {tab === "security" && (
          <div className="bg-white rounded-2xl border border-[#E8E0D0] shadow-sm divide-y divide-[#F5F0E8]">
            {securityLog.map((e, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <Activity size={16} className={
                  e.level === "danger" ? "text-red-500" :
                  e.level === "warn"   ? "text-amber-500" : "text-[#6B6B6B]"
                } />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-[#1A1A1A]">{e.event}</div>
                  <div className="text-xs text-[#6B6B6B]">{e.user}</div>
                </div>
                <span className="text-xs text-[#6B6B6B] shrink-0">{e.time}</span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

function MiniStat({ icon, label, value, danger }: {
  icon: React.ReactNode; label: string; value: string; danger?: boolean;
}) {
  return (
    <div className={`bg-white rounded-xl p-4 border shadow-sm ${danger ? "border-red-200" : "border-[#E8E0D0]"}`}>
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-xs text-[#6B6B6B]">{label}</span></div>
      <div className={`font-black text-lg ${danger ? "text-red-500" : "text-[#1A1A1A]"}`}>{value}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: CashoutStatus }) {
  const map: Record<CashoutStatus, { label: string; cls: string }> = {
    pending:  { label: "Pending",  cls: "bg-amber-100 text-amber-700" },
    approved: { label: "Approved", cls: "bg-blue-100 text-blue-700" },
    paid:     { label: "Paid",     cls: "bg-green-100 text-green-700" },
    rejected: { label: "Rejected", cls: "bg-red-100 text-red-600" },
  };
  const { label, cls } = map[status];
  return (
    <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${cls}`}>
      {status === "pending"  && <Clock size={11} />}
      {status === "approved" && <CheckCircle2 size={11} />}
      {status === "paid"     && <DollarSign size={11} />}
      {status === "rejected" && <XCircle size={11} />}
      {label}
    </span>
  );
}
