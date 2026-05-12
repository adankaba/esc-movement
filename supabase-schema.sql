-- ESC Movement — Supabase Schema
-- Run this in your Supabase SQL editor

-- Users table (extends Clerk auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  referral_code TEXT UNIQUE NOT NULL,
  referred_by TEXT REFERENCES users(referral_code),
  points BIGINT DEFAULT 0,
  total_points_earned BIGINT DEFAULT 0,
  phone_number TEXT,
  phone_verified BOOLEAN DEFAULT FALSE,
  is_banned BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ad watches table
CREATE TABLE IF NOT EXISTS ad_watches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  points_earned INTEGER NOT NULL,
  completion_token TEXT NOT NULL,
  ip_address TEXT,
  watched_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily ad counts (rate limiting)
CREATE TABLE IF NOT EXISTS daily_ad_counts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE,
  count INTEGER DEFAULT 0,
  UNIQUE(user_id, date)
);

-- Passive earnings (referral system)
CREATE TABLE IF NOT EXISTS passive_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  earner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  source_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  points_earned INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cashout requests
CREATE TABLE IF NOT EXISTS cashout_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  points_requested BIGINT NOT NULL,
  usdt_amount NUMERIC(10,4) NOT NULL,
  binance_id TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
  admin_note TEXT,
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- Security events
CREATE TABLE IF NOT EXISTS security_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON users(clerk_id);
CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code);
CREATE INDEX IF NOT EXISTS idx_ad_watches_user_id ON ad_watches(user_id);
CREATE INDEX IF NOT EXISTS idx_ad_watches_watched_at ON ad_watches(watched_at);
CREATE INDEX IF NOT EXISTS idx_daily_ad_counts_user_date ON daily_ad_counts(user_id, date);
CREATE INDEX IF NOT EXISTS idx_passive_earnings_earner ON passive_earnings(earner_id);
CREATE INDEX IF NOT EXISTS idx_cashout_requests_user ON cashout_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_cashout_requests_status ON cashout_requests(status);
CREATE INDEX IF NOT EXISTS idx_security_events_user ON security_events(user_id);

-- Function to get referral members count
CREATE OR REPLACE FUNCTION get_referral_count(p_referral_code TEXT)
RETURNS INTEGER AS $$
  SELECT COUNT(*)::INTEGER FROM users WHERE referred_by = p_referral_code;
$$ LANGUAGE SQL STABLE;

-- Function to award passive points to referrer
CREATE OR REPLACE FUNCTION award_passive_points(
  p_watcher_id UUID,
  p_points_earned INTEGER
) RETURNS VOID AS $$
DECLARE
  v_referral_code TEXT;
  v_referrer_id UUID;
  v_passive_points INTEGER;
BEGIN
  SELECT referred_by INTO v_referral_code FROM users WHERE id = p_watcher_id;
  IF v_referral_code IS NOT NULL THEN
    SELECT id INTO v_referrer_id FROM users WHERE referral_code = v_referral_code;
    IF v_referrer_id IS NOT NULL THEN
      v_passive_points := FLOOR(p_points_earned / 5);
      UPDATE users SET points = points + v_passive_points,
        total_points_earned = total_points_earned + v_passive_points
        WHERE id = v_referrer_id;
      INSERT INTO passive_earnings (earner_id, source_user_id, points_earned)
        VALUES (v_referrer_id, p_watcher_id, v_passive_points);
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql;
