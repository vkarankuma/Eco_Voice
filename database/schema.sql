CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE,
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en-IN'
    CHECK (preferred_language IN ('en-IN', 'hi-IN', 'te-IN')),
  household_code VARCHAR(32),
  city VARCHAR(100),
  pin_code VARCHAR(10),
  consent_store_history BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE waste_categories (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(50) UNIQUE NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  name_hi VARCHAR(100) NOT NULL,
  name_te VARCHAR(100) NOT NULL,
  bin_color VARCHAR(60) NOT NULL,
  requires_special_facility BOOLEAN NOT NULL DEFAULT FALSE,
  is_hazardous BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE waste_items (
  id SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES waste_categories(id) ON DELETE RESTRICT,
  item_key VARCHAR(80) UNIQUE NOT NULL,
  subcategory VARCHAR(100) NOT NULL,
  common_names TEXT[] NOT NULL,
  material VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE disposal_guidelines (
  id SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES waste_categories(id) ON DELETE CASCADE,
  item_id INT REFERENCES waste_items(id) ON DELETE CASCADE,
  recommended_method TEXT NOT NULL,
  avoid_actions TEXT NOT NULL,
  safety_precautions TEXT NOT NULL,
  recycling_or_composting TEXT NOT NULL,
  local_guidance_note TEXT NOT NULL,
  regulatory_source VARCHAR(150) NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE collection_centres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  pin_code VARCHAR(10),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  supported_waste_types TEXT[] NOT NULL,
  contact_phone VARCHAR(40),
  verification_status VARCHAR(30) NOT NULL
    CHECK (verification_status IN ('verified_municipal', 'verified_cpcb', 'unverified_community')),
  source_reference TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE waste_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_slug VARCHAR(50) NOT NULL REFERENCES waste_categories(slug),
  item_label VARCHAR(120) NOT NULL,
  verification_type VARCHAR(30) NOT NULL DEFAULT 'self_reported'
    CHECK (verification_type IN ('self_reported', 'verified_drop_off')),
  points_awarded INT NOT NULL DEFAULT 10 CHECK (points_awarded >= 0),
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE rewards (
  id SERIAL PRIMARY KEY,
  code VARCHAR(60) UNIQUE NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  points_required INT NOT NULL CHECK (points_required >= 0),
  badge_icon VARCHAR(40) NOT NULL
);

CREATE TABLE user_streaks (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  current_streak_days INT NOT NULL DEFAULT 0 CHECK (current_streak_days >= 0),
  longest_streak_days INT NOT NULL DEFAULT 0 CHECK (longest_streak_days >= 0),
  total_eco_points INT NOT NULL DEFAULT 0 CHECK (total_eco_points >= 0),
  last_activity_date DATE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE conversation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  language_code VARCHAR(10) NOT NULL,
  user_transcript TEXT NOT NULL,
  identified_item VARCHAR(120),
  category_slug VARCHAR(50),
  assistant_response TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
