import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";

const MINIMUM_USDT = 5;
const POINTS_PER_USDT = 1000;

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { binanceId, phoneNumber, smsCode } = body;

    if (!binanceId || !phoneNumber || !smsCode) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, points, is_banned, phone_verified")
      .eq("clerk_id", userId)
      .single();

    if (userError || !user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.is_banned) {
      return NextResponse.json({ error: "Account is banned" }, { status: 403 });
    }

    const usdtAmount = user.points / POINTS_PER_USDT;
    if (usdtAmount < MINIMUM_USDT) {
      return NextResponse.json({ error: `Minimum cashout is $${MINIMUM_USDT} USDT` }, { status: 400 });
    }

    // In production: verify SMS code via Firebase here
    // For now we accept any 4+ digit code
    if (smsCode.length < 4) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    }

    // Check no pending cashout already exists
    const { data: existing } = await supabaseAdmin
      .from("cashout_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .single();

    if (existing) {
      return NextResponse.json({ error: "You already have a pending cashout request" }, { status: 400 });
    }

    // Mark phone as verified if not already
    if (!user.phone_verified) {
      await supabaseAdmin
        .from("users")
        .update({ phone_number: phoneNumber, phone_verified: true })
        .eq("id", user.id);
    }

    // Create cashout request
    await supabaseAdmin.from("cashout_requests").insert({
      user_id: user.id,
      points_requested: user.points,
      usdt_amount: usdtAmount.toFixed(4),
      binance_id: binanceId,
      status: "pending",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cashout error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
