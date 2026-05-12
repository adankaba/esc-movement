import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET() {
  try {
    const { data: users, error } = await supabaseAdmin
      .from("users")
      .select("full_name, total_points_earned, referral_code")
      .eq("is_banned", false)
      .order("total_points_earned", { ascending: false })
      .limit(50);

    if (error) throw error;

    const leaderboard = (users || []).map((u, i) => {
      const memberCount = 0; // Would join with referral count in production
      return {
        rank: i + 1,
        name: u.full_name,
        points: u.total_points_earned,
        usdt: (u.total_points_earned * 0.001).toFixed(2),
        memberCount,
      };
    });

    return NextResponse.json({ leaderboard });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
