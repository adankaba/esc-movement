import Link from "next/link";
import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1A1A1A] text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#FF6B2B] rounded-lg flex items-center justify-center">
              <Zap size={18} color="white" fill="white" />
            </div>
            <div>
              <div className="font-bold text-lg">
                ESC<span className="text-[#FF6B2B]">Movement</span>
              </div>
              <div className="text-xs text-gray-400">Every Second Counts</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
            <Link href="/sign-up" className="hover:text-white transition-colors">Sign Up</Link>
            <Link href="/sign-in" className="hover:text-white transition-colors">Log In</Link>
          </div>

          <div className="text-sm text-gray-500 text-center">
            © {new Date().getFullYear()} ESC Movement. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
