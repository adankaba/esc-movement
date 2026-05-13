"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard, Play, Trophy, Wallet, User,
  Menu, X, Zap, LogOut,
} from "lucide-react";

const navLinks = [
  { href: "/dashboard",  label: "Dashboard",  icon: LayoutDashboard },
  { href: "/watch-ads",  label: "Watch Ads",  icon: Play },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/cashout",    label: "Cashout",    icon: Wallet },
  { href: "/profile",    label: "Profile",    icon: User },
];

export default function Navbar() {
  const { isSignedIn, user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "sq">("en");

  const t = {
    en: { login: "Log In", signup: "Sign Up Free" },
    sq: { login: "Hyr",    signup: "Regjistrohu Falas" },
  }[lang];

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#E8E0D0]"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-[#FF6B2B] rounded-lg flex items-center justify-center">
              <Zap size={18} color="white" fill="white" />
            </div>
            <span className="font-bold text-lg text-[#1A1A1A] tracking-tight">
              ESC<span className="text-[#FF6B2B]">Movement</span>
            </span>
          </Link>

          {/* Signed-in desktop nav */}
          {isSignedIn && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      active
                        ? "bg-[#FF6B2B]/10 text-[#FF6B2B]"
                        : "text-[#6B6B6B] hover:bg-[#F5F0E8] hover:text-[#1A1A1A]"
                    }`}
                  >
                    <Icon size={15} />
                    {label}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">

            {/* Language toggle */}
            <button
              onClick={() => setLang(lang === "en" ? "sq" : "en")}
              className="text-xs font-semibold text-[#6B6B6B] hover:text-[#FF6B2B] transition-colors px-2 py-1 rounded border border-[#E8E0D0] hover:border-[#FF6B2B]"
            >
              {lang === "en" ? "🇦🇱 SQ" : "🇬🇧 EN"}
            </button>

            {/* Signed out */}
            {!isSignedIn && (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-[#6B6B6B] hover:text-[#1A1A1A] px-3 py-2 rounded-lg hover:bg-[#F5F0E8] transition-colors"
                >
                  {t.login}
                </Link>
                <Link
                  href="/sign-up"
                  className="text-sm font-semibold bg-[#FF6B2B] text-white px-4 py-2 rounded-lg hover:bg-[#e55a1f] transition-colors"
                >
                  {t.signup}
                </Link>
              </>
            )}

            {/* Signed in */}
            {isSignedIn && (
              <>
                <div className="w-8 h-8 rounded-full bg-[#FF6B2B] flex items-center justify-center text-white text-xs font-bold select-none">
                  {initials}
                </div>
                <button
                  onClick={handleLogout}
                  className="hidden md:flex items-center gap-1.5 text-sm text-[#6B6B6B] hover:text-[#FF6B2B] transition-colors"
                  title="Log out"
                >
                  <LogOut size={16} />
                </button>
                <button
                  className="md:hidden p-2 rounded-lg text-[#6B6B6B] hover:bg-[#F5F0E8]"
                  onClick={() => setMobileOpen(!mobileOpen)}
                >
                  {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isSignedIn && mobileOpen && (
        <div className="md:hidden border-t border-[#E8E0D0] bg-white px-4 py-3 flex flex-col gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#FF6B2B]/10 text-[#FF6B2B]"
                    : "text-[#6B6B6B] hover:bg-[#F5F0E8] hover:text-[#1A1A1A]"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#6B6B6B] hover:bg-[#F5F0E8] hover:text-red-500 transition-colors mt-2 border-t border-[#E8E0D0] pt-3"
          >
            <LogOut size={16} />
            Log Out
          </button>
        </div>
      )}
    </nav>
  );
}
