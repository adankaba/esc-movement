"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Eye, EyeOff, ChevronRight, Check, Zap } from "lucide-react";
import { Suspense } from "react";

function SignUpForm() {
  const { login, isSignedIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirm: "",
    referralCode: "",
  });
  const [showPass, setShowPass]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError]             = useState("");
  const [done, setDone]               = useState(false);

  useEffect(() => {
    if (isSignedIn) router.replace("/dashboard");
    const ref = searchParams.get("ref");
    if (ref) setForm((f) => ({ ...f, referralCode: ref }));
  }, [isSignedIn, router, searchParams]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.fullName.trim()) { setError("Please enter your full name."); return; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (form.password !== form.confirm) { setError("Passwords don't match."); return; }
    login(form.fullName.trim(), form.email.trim());
    setDone(true);
  };

  /* Welcome screen */
  if (done) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-10 shadow-lg border border-[#E8E0D0] text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={30} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-black text-[#1A1A1A] mb-3">Welcome to ESC!</h1>
          <p className="text-[#6B6B6B] mb-8 leading-relaxed">
            Your account is ready. Here&apos;s how to start earning:
          </p>
          <div className="space-y-4 text-left mb-8">
            {[
              "Go to Watch Ads and watch up to 50 ads per day",
              "Share your referral link and earn 20% of what your friends earn",
              "Once you hit $5 USDT, request a cashout to your Binance wallet",
            ].map((text, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-7 h-7 bg-[#FF6B2B] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">{i + 1}</span>
                </div>
                <p className="text-sm text-[#1A1A1A]">{text}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full bg-[#FF6B2B] text-white font-bold py-3.5 rounded-xl hover:bg-[#e55a1f] transition-colors flex items-center justify-center gap-2"
          >
            Go to My Dashboard <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col items-center justify-center px-4 py-12">

      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8">
        <div className="w-9 h-9 bg-[#FF6B2B] rounded-lg flex items-center justify-center">
          <Zap size={20} color="white" fill="white" />
        </div>
        <span className="font-bold text-xl text-[#1A1A1A]">
          ESC<span className="text-[#FF6B2B]">Movement</span>
        </span>
      </Link>

      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-lg border border-[#E8E0D0]">
        <h1 className="text-3xl font-black text-[#1A1A1A] mb-1">Create your account</h1>
        <p className="text-[#6B6B6B] mb-8">Start earning USDT today — it&apos;s free.</p>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full name */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={set("fullName")}
              placeholder="Your full name"
              required
              className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="your@email.com"
              required
              className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={set("password")}
                placeholder="Min. 8 characters"
                required
                className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 pr-12 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#1A1A1A]">
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm password */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={form.confirm}
                onChange={set("confirm")}
                placeholder="Repeat your password"
                required
                className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 pr-12 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#1A1A1A]">
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Referral code */}
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">
              Referral Code <span className="font-normal text-[#6B6B6B]">(optional)</span>
            </label>
            <input
              type="text"
              value={form.referralCode}
              onChange={(e) => setForm((f) => ({ ...f, referralCode: e.target.value.toUpperCase() }))}
              placeholder="ESC-XXXXXXXX"
              className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm font-mono focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-[#FF6B2B] text-white font-bold py-3.5 rounded-xl hover:bg-[#e55a1f] transition-colors flex items-center justify-center gap-2 mt-2"
          >
            Create Free Account <ChevronRight size={18} />
          </button>
        </form>

        <p className="text-center text-sm text-[#6B6B6B] mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-[#FF6B2B] font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#FF6B2B]/20 border-t-[#FF6B2B] rounded-full animate-spin" />
      </div>
    }>
      <SignUpForm />
    </Suspense>
  );
}
