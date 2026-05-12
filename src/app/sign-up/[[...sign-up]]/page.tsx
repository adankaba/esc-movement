"use client";

import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { Zap } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ReferralAwareSignUp() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");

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

      <div className="mb-4 text-center">
        <h1 className="text-3xl font-black text-[#1A1A1A] mb-1">Create your account</h1>
        <p className="text-[#6B6B6B]">Start earning USDT today — it&apos;s free.</p>
        {ref && (
          <div className="mt-3 inline-flex items-center gap-2 bg-[#FF6B2B]/10 text-[#FF6B2B] text-sm font-semibold px-4 py-1.5 rounded-full">
            🎉 You were invited! Referral code: {ref}
          </div>
        )}
      </div>

      <SignUp
        appearance={{
          layout: { socialButtonsPlacement: "top" },
          elements: {
            rootBox: "w-full max-w-md",
            card: "bg-white rounded-3xl shadow-lg border border-[#E8E0D0] p-0",
            headerTitle: "hidden",
            headerSubtitle: "hidden",
            socialButtonsBlockButton:
              "border border-[#E8E0D0] rounded-xl font-semibold text-[#1A1A1A] hover:bg-[#F5F0E8] transition-colors",
            dividerLine: "bg-[#E8E0D0]",
            dividerText: "text-[#6B6B6B] text-xs",
            formFieldInput:
              "border border-[#E8E0D0] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20",
            formButtonPrimary:
              "bg-[#FF6B2B] hover:bg-[#e55a1f] rounded-xl font-bold text-white transition-colors",
            footerActionLink: "text-[#FF6B2B] font-semibold hover:underline",
          },
        }}
      />
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center"><div className="w-8 h-8 border-4 border-[#FF6B2B]/20 border-t-[#FF6B2B] rounded-full animate-spin" /></div>}>
      <ReferralAwareSignUp />
    </Suspense>
  );
}
