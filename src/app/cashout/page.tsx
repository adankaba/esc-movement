"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { DollarSign, Smartphone, Shield, Clock, CheckCircle2, AlertCircle, ChevronRight } from "lucide-react";
import { pointsToUSDT, formatUSDT } from "@/lib/utils";

const MOCK_POINTS = 12450;
const MINIMUM_USDT = 5;

type CashoutStep = "form" | "verify_phone" | "submitted";
type CashoutStatus = "pending" | "approved" | "paid" | null;

export default function CashoutPage() {
  const [step, setStep] = useState<CashoutStep>("form");
  const [cashoutStatus] = useState<CashoutStatus>(null);
  const [binanceId, setBinanceId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [smsCode, setSmsCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [smsSent, setSmsSent] = useState(false);

  const usdt = pointsToUSDT(MOCK_POINTS);
  const canCashout = usdt >= MINIMUM_USDT;

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!binanceId.trim()) {
      setError("Please enter your Binance ID or Binance email.");
      return;
    }
    setStep("verify_phone");
  };

  const handleSendSms = async () => {
    setLoading(true);
    // Simulate SMS send
    await new Promise((r) => setTimeout(r, 1500));
    setSmsSent(true);
    setLoading(false);
  };

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (smsCode.length < 4) {
      setError("Please enter the code sent to your phone.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/cashout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ binanceId, phoneNumber, smsCode, points: MOCK_POINTS }),
      });
      if (res.ok) {
        setStep("submitted");
      } else {
        const data = await res.json();
        setError(data.error || "Something went wrong.");
      }
    } catch {
      // Dev mode: simulate success
      setStep("submitted");
    } finally {
      setLoading(false);
    }
  };

  if (step === "submitted" || cashoutStatus) {
    const status = cashoutStatus || "pending";
    const stages: { key: CashoutStatus; label: string; desc: string }[] = [
      { key: "pending", label: "Pending Verification", desc: "Our team is reviewing your request." },
      { key: "approved", label: "Approved", desc: "Your cashout has been approved." },
      { key: "paid", label: "Paid", desc: "USDT sent to your Binance wallet." },
    ];
    const currentIndex = stages.findIndex((s) => s.key === status);

    return (
      <div className="min-h-screen bg-[#FAFAF8]">
        <Navbar />
        <div className="pt-16">
          <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-[#FF6B2B]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign size={30} className="text-[#FF6B2B]" />
              </div>
              <h1 className="text-3xl font-black text-[#1A1A1A] mb-2">Cashout Request Sent!</h1>
              <p className="text-[#6B6B6B]">We&apos;ll process your request within the monthly cycle.</p>
            </div>

            <div className="bg-white rounded-2xl p-7 border border-[#E8E0D0] shadow-sm mb-6">
              <h2 className="font-bold text-[#1A1A1A] mb-6">Request Status</h2>
              <div className="space-y-6">
                {stages.map((stage, i) => {
                  const done = i <= currentIndex;
                  const active = i === currentIndex;
                  return (
                    <div key={stage.key} className="flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${done ? "bg-[#FF6B2B]" : "bg-[#E8E0D0]"}`}>
                        {done
                          ? <CheckCircle2 size={16} color="white" />
                          : <Clock size={16} color="#6B6B6B" />
                        }
                      </div>
                      <div>
                        <div className={`font-semibold text-sm ${active ? "text-[#FF6B2B]" : done ? "text-[#1A1A1A]" : "text-[#6B6B6B]"}`}>
                          {stage.label}
                        </div>
                        <div className="text-xs text-[#6B6B6B] mt-0.5">{stage.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#FFF8F5] rounded-2xl p-5 border border-[#FFB347]/30">
              <div className="flex items-start gap-3">
                <Clock size={18} className="text-[#FFB347] flex-shrink-0 mt-0.5" />
                <p className="text-sm text-[#6B6B6B]">
                  Cashouts are processed once per month. The admin will manually send USDT to your Binance wallet and mark your request as paid.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "verify_phone") {
    return (
      <div className="min-h-screen bg-[#FAFAF8]">
        <Navbar />
        <div className="pt-16">
          <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-[#FF6B2B]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone size={30} className="text-[#FF6B2B]" />
              </div>
              <h1 className="text-2xl font-black text-[#1A1A1A] mb-2">Verify Your Phone</h1>
              <p className="text-[#6B6B6B] text-sm">Required once before your first cashout. One phone per account.</p>
            </div>

            <div className="bg-white rounded-2xl p-7 border border-[#E8E0D0] shadow-sm">
              <form onSubmit={handleVerifyPhone} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Phone Number</label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 555 000 0000"
                      className="flex-1 border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={handleSendSms}
                      disabled={loading || smsSent || !phoneNumber}
                      className="px-4 py-3.5 bg-[#FF6B2B] text-white text-sm font-semibold rounded-xl hover:bg-[#e55a1f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {loading ? "Sending..." : smsSent ? "Sent ✓" : "Send Code"}
                    </button>
                  </div>
                </div>

                {smsSent && (
                  <div>
                    <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Verification Code</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={smsCode}
                      onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="000000"
                      className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-center text-xl font-bold tracking-widest focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
                    />
                  </div>
                )}

                {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-3 rounded-lg">{error}</p>}

                <button
                  type="submit"
                  disabled={loading || !smsSent || smsCode.length < 4}
                  className="w-full bg-[#FF6B2B] text-white font-bold py-3.5 rounded-xl hover:bg-[#e55a1f] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? "Processing..." : <>Submit Cashout Request <ChevronRight size={18} /></>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">

          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl font-black text-[#1A1A1A] mb-2">Cash Out</h1>
            <p className="text-[#6B6B6B]">Convert your points to USDT and receive it on Binance.</p>
          </div>

          {/* Balance card */}
          <div className="bg-gradient-to-r from-[#FF6B2B] to-[#FFB347] rounded-2xl p-7 text-white mb-6 text-center">
            <div className="text-sm font-semibold opacity-80 mb-2">Your Current Balance</div>
            <div className="text-4xl font-black mb-1">{formatUSDT(usdt)}</div>
            <div className="text-sm opacity-80">{MOCK_POINTS.toLocaleString()} points</div>
          </div>

          {/* Minimum notice */}
          {!canCashout && (
            <div className="bg-[#FFF8F5] border border-[#FFB347]/30 rounded-2xl p-5 mb-6 flex items-start gap-3">
              <AlertCircle size={18} className="text-[#FFB347] flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm text-[#1A1A1A] mb-1">Minimum not reached</div>
                <p className="text-sm text-[#6B6B6B]">
                  You need at least {formatUSDT(MINIMUM_USDT)} USDT to request a cashout. Keep watching ads!
                </p>
              </div>
            </div>
          )}

          {/* Cashout form */}
          {canCashout && (
            <div className="bg-white rounded-2xl p-7 border border-[#E8E0D0] shadow-sm mb-6">
              <form onSubmit={handleSubmitForm} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Binance ID or Binance Email</label>
                  <input
                    type="text"
                    value={binanceId}
                    onChange={(e) => setBinanceId(e.target.value)}
                    placeholder="your@email.com or Binance UID"
                    className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
                    required
                  />
                  <p className="text-xs text-[#6B6B6B] mt-1.5">We&apos;ll send USDT directly to this Binance account.</p>
                </div>

                {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-3 rounded-lg">{error}</p>}

                <button
                  type="submit"
                  className="w-full bg-[#FF6B2B] text-white font-bold py-3.5 rounded-xl hover:bg-[#e55a1f] transition-colors flex items-center justify-center gap-2"
                >
                  Continue to Phone Verification <ChevronRight size={18} />
                </button>
              </form>
            </div>
          )}

          {/* Info cards */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-[#E8E0D0] shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield size={20} className="text-[#FF6B2B]" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#1A1A1A] mb-1">Minimum {formatUSDT(MINIMUM_USDT)} USDT</div>
                <p className="text-xs text-[#6B6B6B]">You must have at least $5 USDT in points before requesting a cashout.</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E8E0D0] shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock size={20} className="text-[#FF6B2B]" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#1A1A1A] mb-1">Monthly Processing</div>
                <p className="text-xs text-[#6B6B6B]">Cashouts are processed once per month. Our admin manually sends USDT after verifying your request.</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E8E0D0] shadow-sm flex items-start gap-4">
              <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Smartphone size={20} className="text-[#FF6B2B]" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#1A1A1A] mb-1">Phone Verification Required</div>
                <p className="text-xs text-[#6B6B6B]">Your phone number is verified once before your first cashout. One phone number per account.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
