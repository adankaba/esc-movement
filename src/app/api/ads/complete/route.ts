import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";

const POINTS_PER_AD = 10;
const MAX_ADS_PER_DAY = 50;

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { completionToken } = body;

    if (!completionToken || typeof completionToken !== "string") {
      return NextResponse.json({ error: "Invalid completion token" }, { status: 400 });
    }

    // Validate token format (in production: verify against Adsterra's callback signature)
    if (!completionToken.startsWith("mock-token-") && !completionToken.includes("-")) {
      await logSecurityEvent(userId, "invalid_token", { token: completionToken });
      return NextResponse.json({ error: "Token validation failed" }, { status: 400 });
    }

    // Get user from Supabase
    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, is_banned")
      .eq("clerk_id", userId)
      .single();

    if (userError || !user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.is_banned) {
      return NextResponse.json({ error: "Account is banned" }, { status: 403 });
    }

    // Check daily rate limit
    const today = new Date().toISOString().split("T")[0];
    const { data: dailyCount } = await supabaseAdmin
      .from("daily_ad_counts")
      .select("count")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    const currentCount = dailyCount?.count || 0;
    if (currentCount >= MAX_ADS_PER_DAY) {
      await logSecurityEvent(userId, "rate_limit_exceeded", { count: currentCount, date: today });
      return NextResponse.json({ error: "Daily limit reached" }, { status: 429 });
    }

    // Check for suspicious speed (more than 50 ads in less than 30 mins is impossible for humans)
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const { count: recentCount } = await supabaseAdmin
      .from("ad_watches")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("watched_at", thirtyMinutesAgo);

    if ((recentCount || 0) >= 30) {
      await logSecurityEvent(userId, "suspicious_speed", { recentCount, window: "30min" });
      return NextResponse.json({ error: "Suspicious activity detected" }, { status: 429 });
    }

    // Award points
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";

    await supabaseAdmin.from("ad_watches").insert({
      user_id: user.id,
      points_earned: POINTS_PER_AD,
      completion_token: completionToken,
      ip_address: ip,
    });

    // Update or insert daily count
    await supabaseAdmin.from("daily_ad_counts").upsert(
      { user_id: user.id, date: today, count: currentCount + 1 },
      { onConflict: "user_id,date" }
    );

    // Add points to user balance
    await supabaseAdmin
      .from("users")
      .update({
        points: supabaseAdmin.rpc("increment_points", { row_id: user.id, amount: POINTS_PER_AD }) as unknown as number,
        total_points_earned: supabaseAdmin.rpc("increment_total_points", { row_id: user.id, amount: POINTS_PER_AD }) as unknown as number,
      })
      .eq("id", user.id);

    // Award passive points to referrer (1/5 of earned)
    await supabaseAdmin.rpc("award_passive_points", {
      p_watcher_id: user.id,
      p_points_earned: POINTS_PER_AD,
    });

    return NextResponse.json({ success: true, pointsEarned: POINTS_PER_AD });
  } catch (error) {
    console.error("Ad completion error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function logSecurityEvent(clerkId: string, eventType: string, details: Record<string, unknown>) {
  try {
    const { data: user } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("clerk_id", clerkId)
      .single();

    if (user) {
      await supabaseAdmin.from("security_events").insert({
        user_id: user.id,
        event_type: eventType,
        details,
      });
    }
  } catch {
    // Non-critical, don't throw
  }
}
