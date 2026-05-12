import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";

function generateReferralCode(clerkId: string): string {
  return `ESC-${clerkId.slice(-8).toUpperCase()}`;
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { fullName, email, referralCode } = body;

    // Check if user already exists
    const { data: existing } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("clerk_id", userId)
      .single();

    if (existing) {
      return NextResponse.json({ success: true, message: "User already exists" });
    }

    // Validate referral code if provided
    let referredBy: string | null = null;
    if (referralCode) {
      const { data: referrer } = await supabaseAdmin
        .from("users")
        .select("referral_code")
        .eq("referral_code", referralCode)
        .single();
      if (referrer) referredBy = referralCode;
    }

    const myReferralCode = generateReferralCode(userId);

    await supabaseAdmin.from("users").insert({
      clerk_id: userId,
      full_name: fullName,
      email,
      referral_code: myReferralCode,
      referred_by: referredBy,
      points: 0,
      total_points_earned: 0,
    });

    return NextResponse.json({ success: true, referralCode: myReferralCode });
  } catch (error) {
    console.error("User create error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
