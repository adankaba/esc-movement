"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { pointsToUSDT, formatUSDT } from "@/lib/utils";
import {
  DollarSign, ShieldCheck, Clock, CheckCircle2,
  AlertTriangle, ChevronRight, Info,
} from "lucide-react";

const MIN_USDT = 5;

type Step = "form" | "review" | "submitted";

export default function CashoutPage() {
  const { user, isSignedIn } = useAuth();
  const router = useRouter();

  const [step, setStep]         = useState<Step>("form");
  const [binanceId, setBinanceId] = useState("");
  const [phone, setPhone]       = useState("");
  const [otp, setOtp]           = useState("");
  const [otpSent, setOtpSent]   = useState(false);
  const [error, setError]       = useState("");

  useEffect(() => {
    if (!isSignedIn) router.replace("/login");
  }, [isSignedIn, router]);

  if (!isSignedIn || !user) return null;

  const balance    = pointsToUSDT(user.points);
  const canCashout = balance >= MIN_USDT;

  const sendOtp = () => {
    if (!phone.trim()) { setError("Please enter your phone number."); return; }
    setError("");
    setOtpSent(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!binanceId.trim()) { setError("Please enter your Binance Pay ID."); return; }
    if (!otpSent)          { setError("Please verify your phone number first."); return; }
    if (!otp.trim())       { setError("Please enter the verification code."); return; }
    setStep("review");
  };

  const confirm = () => setStep("submitted");

  /* ── Submitted state ── */
  if (step === "submitted") {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-10 shadow-lg border border-[#E8E0D0] text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={30} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-black text-[#1A1A1A] mb-3">Request Submitted</h1>
          <p className="text-[#6B6B6B] mb-6 leading-relaxed text-sm">
            Your cashout request for <strong className="text-[#FF6B2B]">{formatUSDT(balance)} USDT</strong> is pending review.
            Payouts are processed on the 1st and 15th of each month.
          </p>
          <div className="space-y-3 text-left mb-8">
            {[
              { label: "Pending Verification", active: true },
              { label: "Approved",             active: false },
              { label: "Paid",                 active: false },
            ].map(({ label, active }) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${active ? "bg-[#FF6B2B]" : "bg-[#E8E0D0]"}`}>
                  {active
                    ? <CheckCircle2 size={14} color="white" />
                    : <Clock size={14} color="#6B6B6B" />
                  }
                </div>
                <span className={`text-sm ${active ? "font-semibold text-[#1A1A1A]" : "text-[#6B6B6B]"}`}>{label}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full bg-[#FF6B2B] text-white font-bold py-3.5 rounded-xl hover:bg-[#e55a1f] transition-colors flex items-center justify-center gap-2"
          >
            Back to Dashboard <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  /* ── Review state ── */
  if (step === "review") {
    return (
      <div className="min-h-screen bg-[#FAFAF8]">
        <div className="max-w-md mx-auto px-4 sm:px-6 py-10">
          <h1 className="text-3xl font-black text-[#1A1A1A] mb-2">Confirm Cashout</h1>
          <p className="text-[#6B6B6B] mb-8">Please review your details before submitting.</p>

          <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm mb-6 space-y-4">
            <Row label="Amount" value={`${formatUSDT(balance)} USDT`} highlight />
            <Row label="Binance Pay ID" value={binanceId} />
            <Row label="Phone verified" value={phone} />
          </div>

          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6">
            <Info size={16} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800">
              Once submitted, your request will be reviewed within 48 hours. Requests are only processed on the 1st and 15th of each month.
            </p>
          </div>

          <button
            onClick={confirm}
            className="w-full bg-[#FF6B2B] text-white font-bold py-3.5 rounded-xl hover:bg-[#e55a1f] transition-colors flex items-center justify-center gap-2 mb-3"
          >
            Confirm &amp; Submit <ChevronRight size={18} />
          </button>
          <button
            onClick={() => setStep("form")}
            className="w-full border border-[#E8E0D0] text-[#6B6B6B] font-semibold py-3 rounded-xl hover:bg-[#F5F0E8] transition-colors text-sm"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  /* ── Form state ── */
  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-md mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#1A1A1A]">Cashout</h1>
          <p className="text-[#6B6B6B] mt-1">Withdraw your earnings to your Binance wallet.</p>
        </div>

        {/* Balance card */}
        <div className="bg-gradient-to-r from-[#FF6B2B] to-[#FFB347] rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign size={20} className="opacity-80" />
            <span className="font-semibold opacity-90 text-sm">Available Balance</span>
          </div>
          <div className="text-4xl font-black mb-1">{formatUSDT(balance)} USDT</div>
          <div className="text-white/70 text-sm">{user.points.toLocaleString()} points</div>
        </div>

        {/* Minimum notice */}
        {!canCashout && (
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-6">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <span className="font-semibold">Minimum not reached.</span> You need at least ${MIN_USDT} USDT ({(MIN_USDT * 1000).toLocaleString()} points) to request a cashout. You&apos;re {formatUSDT(MIN_USDT - balance)} USDT away.
            </div>
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm mb-6">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Binance ID */}
            <div>
              <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Binance Pay ID</label>
              <input
                type="text"
                value={binanceId}
                onChange={(e) => setBinanceId(e.target.value)}
                placeholder="Your Binance Pay ID or email"
                disabled={!canCashout}
                className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-[#6B6B6B] mt-1.5">Find your Binance Pay ID under Pay &gt; Receive in the Binance app.</p>
            </div>

            {/* Phone verification */}
            <div>
              <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Phone Number</label>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 000 0000"
                  disabled={!canCashout || otpSent}
                  className="flex-1 border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={!canCashout || otpSent}
                  className="px-4 py-3 bg-[#FF6B2B] text-white text-sm font-semibold rounded-xl hover:bg-[#e55a1f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {otpSent ? "Sent ✓" : "Send Code"}
                </button>
              </div>
            </div>

            {/* OTP */}
            {otpSent && (
              <div>
                <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Verification Code</label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit code"
                  maxLength={6}
                  className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm font-mono tracking-widest focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
                />
                <p className="text-xs text-[#6B6B6B] mt-1.5">Code sent to {phone}. Check your SMS.</p>
              </div>
            )}

            {error && (
              <p className="text-red-500 text-sm bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!canCashout}
              className="w-full bg-[#FF6B2B] text-white font-bold py-3.5 rounded-xl hover:bg-[#e55a1f] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Review Request <ChevronRight size={18} />
            </button>
          </form>
        </div>

        {/* Trust signals */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 border border-[#E8E0D0] flex items-start gap-3">
            <ShieldCheck size={18} className="text-green-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-[#1A1A1A]">Verified Payouts</div>
              <div className="text-xs text-[#6B6B6B]">Every request is reviewed before payment</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-[#E8E0D0] flex items-start gap-3">
            <Clock size={18} className="text-[#FF6B2B] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-[#1A1A1A]">Monthly Cycles</div>
              <div className="text-xs text-[#6B6B6B]">Processed on the 1st &amp; 15th</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-[#F5F0E8] last:border-0">
      <span className="text-sm text-[#6B6B6B]">{label}</span>
      <span className={`text-sm font-semibold ${highlight ? "text-[#FF6B2B]" : "text-[#1A1A1A]"}`}>{value}</span>
    </div>
  );
}
