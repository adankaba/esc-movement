"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Eye, EyeOff, ChevronRight, Zap } from "lucide-react";

export default function LoginPage() {
  const { login, isSignedIn } = useAuth();
  const router = useRouter();

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");

  useEffect(() => {
    if (isSignedIn) router.replace("/dashboard");
  }, [isSignedIn, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in both fields."); return; }
    if (password.length < 4) { setError("Invalid password."); return; }
    /* In real app this would verify credentials against the database.
       For now we accept any valid-looking input and log the user in. */
    const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    login(name, email);
    router.push("/dashboard");
  };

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
        <h1 className="text-3xl font-black text-[#1A1A1A] mb-1">Welcome back</h1>
        <p className="text-[#6B6B6B] mb-8">Log in to keep earning.</p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-[#1A1A1A]">Password</label>
              <button type="button" className="text-xs text-[#FF6B2B] hover:underline font-medium">
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                required
                className="w-full border border-[#E8E0D0] rounded-xl px-4 py-3.5 pr-12 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/20 transition-all"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#1A1A1A]">
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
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
            Log In <ChevronRight size={18} />
          </button>
        </form>

        <p className="text-center text-sm text-[#6B6B6B] mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-[#FF6B2B] font-semibold hover:underline">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
