"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import {
  ChevronRight, DollarSign, Play, Shield,
  TrendingUp, Users, Zap, Award, Clock,
} from "lucide-react";

/* ─────────────────────────────────────────────
   Animated number counter
───────────────────────────────────────────── */
function Counter({
  target,
  duration = 2200,
  prefix = "",
  suffix = "",
}: {
  target: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const t0 = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.floor(eased * target));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {prefix}{value.toLocaleString()}{suffix}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Floating "live earnings" notifications
───────────────────────────────────────────── */
const NAMES   = ["Amina K.","Raj M.","Sofia L.","Djibril A.","Maria T.","Kofi B.","Elena V.","Omar S.","Yuki N.","Fatima H.","Carlos R.","Priya P.","Lena W.","Tariq O.","Asel D."];
const AMOUNTS = ["$0.25","$0.50","$0.10","$0.75","$0.30","$1.00","$0.40"];

type Notif = { id: number; name: string; amount: string; left: number };

function FloatingNotifications() {
  const [list, setList] = useState<Notif[]>([]);
  const counter = useRef(0);

  useEffect(() => {
    const spawn = () => {
      const id = counter.current++;
      const name   = NAMES[Math.floor(Math.random() * NAMES.length)];
      const amount = AMOUNTS[Math.floor(Math.random() * AMOUNTS.length)];
      const left   = 8 + Math.random() * 65;
      setList((prev) => [...prev.slice(-7), { id, name, amount, left }]);
      setTimeout(() => setList((prev) => prev.filter((n) => n.id !== id)), 4300);
    };
    spawn();
    const iv = setInterval(spawn, 2600);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {list.map((n) => (
        <div
          key={n.id}
          className="float-notification absolute bottom-20 flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 shadow-lg border border-[#E8E0D0]"
          style={{ left: `${n.left}%` }}
        >
          <div className="w-6 h-6 bg-[#FF6B2B]/10 rounded-full flex items-center justify-center shrink-0">
            <DollarSign size={11} className="text-[#FF6B2B]" />
          </div>
          <span className="text-xs font-semibold text-[#1A1A1A] whitespace-nowrap">
            {n.name} just earned <span className="text-[#FF6B2B]">{n.amount}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Scroll fade-in wrapper
───────────────────────────────────────────── */
function FadeIn({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Static data
───────────────────────────────────────────── */
const tiers = [
  { icon: "🌱", name: "Starter", range: "0–4 members",   perk: "Basic video ads",                color: "#95A5A6" },
  { icon: "🔨", name: "Builder", range: "5–19 members",  perk: "Video ads + bonus content",       color: "#3498DB" },
  { icon: "⚡", name: "Leader",  range: "20–49 members", perk: "Surveys + higher earnings",       color: "#2ECC71" },
  { icon: "💎", name: "Elite",   range: "50–99 members", perk: "Premium offers unlocked",         color: "#9B59B6" },
  { icon: "👑", name: "Legend",  range: "100+ members",  perk: "Highest payouts + special badge", color: "#FFD700" },
];

const topEarners = [
  { rank: 1, name: "Andi B.",   pts: 48200, usdt: "48.20", tier: "Legend" },
  { rank: 2, name: "Mirela S.", pts: 41700, usdt: "41.70", tier: "Elite"  },
  { rank: 3, name: "Dren K.",   pts: 36500, usdt: "36.50", tier: "Elite"  },
];

const steps = [
  {
    n: "01",
    icon: <Users size={28} className="text-[#FF6B2B]" />,
    title: "Create Your Account",
    desc: "Sign up for free in under 60 seconds. No credit card, no catch.",
  },
  {
    n: "02",
    icon: <Play size={28} className="text-[#FF6B2B]" />,
    title: "Watch Ads Daily",
    desc: "Watch up to 50 short ads per day. Each one adds verified USDT points to your balance.",
  },
  {
    n: "03",
    icon: <DollarSign size={28} className="text-[#FF6B2B]" />,
    title: "Cash Out to Binance",
    desc: "Once you hit $5 USDT, request your cashout. We send it directly to your Binance wallet.",
  },
];

const trustPoints = [
  { icon: <Shield size={20} className="text-[#FF6B2B]" />,  title: "Server-Side Validation",   desc: "Every ad completion is verified on our server. Zero points come from your browser." },
  { icon: <Clock size={20} className="text-[#FF6B2B]" />,   title: "50-Ad Daily Limit",         desc: "Maximum 50 ads per account per day, enforced server-side to keep things fair." },
  { icon: <Award size={20} className="text-[#FF6B2B]" />,   title: "Phone Verification",        desc: "One account per phone number, verified before your first cashout." },
  { icon: <Zap size={20} className="text-[#FF6B2B]" />,     title: "Rate Limiting",             desc: "API abuse is detected and blocked automatically. Bots get banned." },
  { icon: <TrendingUp size={20} className="text-[#FF6B2B]" />, title: "Anti-Abuse Detection",  desc: "Unusual patterns are automatically flagged and reviewed by our admin team." },
  { icon: <DollarSign size={20} className="text-[#FF6B2B]" />, title: "Manual Cashout Review", desc: "Every payout is reviewed by a human before USDT is sent — protecting everyone." },
];

/* ─────────────────────────────────────────────
   Page
───────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8]">

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-b from-[#FFF8F5] to-[#FAFAF8]">
        {/* Soft background blobs */}
        <div className="absolute top-24 right-0 w-96 h-96 bg-[#FF6B2B]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#FFB347]/8 rounded-full blur-3xl pointer-events-none" />

        <FloatingNotifications />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center relative z-10 w-full">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-[#FF6B2B]/10 text-[#FF6B2B] text-sm font-semibold px-4 py-2 rounded-full mb-8">
            <Zap size={14} fill="currentColor" />
            Watch Ads · Earn USDT · Every Second Counts
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-[#1A1A1A] leading-tight tracking-tight mb-6">
            Every Second{" "}
            <span className="text-[#FF6B2B] relative inline-block">
              Counts
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                <path d="M2 10 C75 2,225 2,298 10" stroke="#FF6B2B" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
              </svg>
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-[#6B6B6B] max-w-2xl mx-auto mb-10 leading-relaxed">
            Watch short ads and earn real USDT. Build your group, climb the tiers,
            and cash out monthly — straight to your Binance wallet.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center gap-2 bg-[#FF6B2B] text-white font-bold text-lg px-8 py-4 rounded-xl hover:bg-[#e55a1f] transition-colors shadow-lg shadow-[#FF6B2B]/25 pulse-btn"
            >
              Sign Up Free <ChevronRight size={20} />
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex items-center justify-center gap-2 bg-white text-[#1A1A1A] font-semibold text-lg px-8 py-4 rounded-xl border border-[#E8E0D0] hover:border-[#FF6B2B] hover:text-[#FF6B2B] transition-colors"
            >
              <Trophy size={20} /> View Leaderboard
            </Link>
          </div>

          {/* Live USDT counter */}
          <div className="inline-flex flex-col items-center bg-white rounded-2xl px-10 py-6 shadow-md border border-[#E8E0D0]">
            <div className="text-4xl sm:text-5xl font-black text-[#FF6B2B]">
              $<Counter target={1247} duration={2000} />.50
            </div>
            <div className="text-sm text-[#6B6B6B] mt-1 font-medium">
              Total USDT paid out to our users
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="bg-[#F5F0E8] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <FadeIn className="text-center mb-14">
            <p className="text-sm font-semibold text-[#FF6B2B] uppercase tracking-widest mb-3">Simple process</p>
            <h2 className="text-4xl font-black text-[#1A1A1A]">How It Works</h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <FadeIn key={i} delay={i * 120}>
                <div className="bg-white rounded-2xl p-8 border border-[#E8E0D0] shadow-sm relative h-full">
                  <span className="absolute top-6 right-6 text-6xl font-black text-[#FF6B2B]/6 leading-none select-none">
                    {s.n}
                  </span>
                  <div className="w-14 h-14 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center mb-5">
                    {s.icon}
                  </div>
                  <h3 className="text-xl font-bold text-[#1A1A1A] mb-3">{s.title}</h3>
                  <p className="text-[#6B6B6B] leading-relaxed">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── TIER SYSTEM ── */}
      <section className="py-20 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <FadeIn className="text-center mb-14">
            <p className="text-sm font-semibold text-[#FF6B2B] uppercase tracking-widest mb-3">Grow your group</p>
            <h2 className="text-4xl font-black text-[#1A1A1A] mb-4">Unlock Higher Tiers</h2>
            <p className="text-[#6B6B6B] max-w-xl mx-auto">
              Invite friends and earn 20% of every point they earn — automatically, forever.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
            {tiers.map((tier, i) => (
              <FadeIn key={tier.name} delay={i * 80}>
                <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 text-center h-full flex flex-col">
                  <div className="text-3xl mb-3">{tier.icon}</div>
                  <div
                    className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-3 mx-auto"
                    style={{ backgroundColor: `${tier.color}22`, color: tier.color }}
                  >
                    {tier.name}
                  </div>
                  <div className="text-xs text-[#6B6B6B] font-medium mb-3">{tier.range}</div>
                  <p className="text-sm text-[#1A1A1A] flex-1">{tier.perk}</p>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Passive income callout */}
          <FadeIn delay={200}>
            <div className="bg-gradient-to-r from-[#FF6B2B] to-[#FFB347] rounded-2xl p-8 text-white text-center">
              <TrendingUp size={32} className="mx-auto mb-4 opacity-90" />
              <h3 className="text-2xl font-bold mb-2">Earn While You Sleep</h3>
              <p className="text-white/85 max-w-lg mx-auto">
                When someone you referred watches an ad, you earn 20% of their points automatically —
                no extra effort needed. Two tiers only, no pyramid scheme.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── LEADERBOARD PREVIEW ── */}
      <section className="bg-[#F5F0E8] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <FadeIn className="text-center mb-12">
            <p className="text-sm font-semibold text-[#FF6B2B] uppercase tracking-widest mb-3">Top earners</p>
            <h2 className="text-4xl font-black text-[#1A1A1A]">This Week&apos;s Leaders</h2>
          </FadeIn>

          <div className="max-w-2xl mx-auto space-y-4 mb-8">
            {topEarners.map((e, i) => (
              <FadeIn key={e.rank} delay={i * 100}>
                <div className="bg-white rounded-2xl px-6 py-5 flex items-center gap-5 shadow-sm border border-[#E8E0D0] hover:shadow-md transition-shadow">
                  <div className="text-2xl w-10 text-center">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[#1A1A1A]">{e.name}</div>
                    <div className="text-xs text-[#6B6B6B]">{e.tier} tier</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#1A1A1A]">{e.pts.toLocaleString()} pts</div>
                    <div className="text-sm font-semibold text-[#FF6B2B]">${e.usdt} USDT</div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={300} className="text-center">
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-2 text-[#FF6B2B] font-semibold hover:underline"
            >
              See the full leaderboard <ChevronRight size={16} />
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ── TRUST / SECURITY ── */}
      <section className="py-20 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <FadeIn className="text-center mb-14">
            <p className="text-sm font-semibold text-[#FF6B2B] uppercase tracking-widest mb-3">Built to be fair</p>
            <h2 className="text-4xl font-black text-[#1A1A1A]">5 Layers of Security</h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trustPoints.map((tp, i) => (
              <FadeIn key={i} delay={i * 70}>
                <div className="bg-white rounded-2xl p-6 border border-[#E8E0D0] shadow-sm flex gap-4 h-full">
                  <div className="w-10 h-10 bg-[#FF6B2B]/10 rounded-xl flex items-center justify-center shrink-0">
                    {tp.icon}
                  </div>
                  <div>
                    <div className="font-bold text-[#1A1A1A] mb-1">{tp.title}</div>
                    <p className="text-sm text-[#6B6B6B] leading-relaxed">{tp.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="bg-gradient-to-b from-[#FF6B2B] to-[#e55a1f] py-24 text-center">
        <FadeIn>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Ready to Start Earning?
          </h2>
          <p className="text-white/85 text-lg mb-10 max-w-xl mx-auto">
            Join thousands of users already earning USDT every day.
            Takes less than a minute to get started.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-white text-[#FF6B2B] font-bold text-lg px-10 py-4 rounded-xl hover:bg-[#FFF8F5] transition-colors shadow-lg"
          >
            Sign Up Free — It&apos;s Free <ChevronRight size={20} />
          </Link>
        </FadeIn>
      </section>

      <Footer />
    </div>
  );
}

function Trophy({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
