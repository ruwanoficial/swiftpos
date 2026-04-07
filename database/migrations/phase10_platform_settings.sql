-- Platform-level settings for super admin control
-- Run once in Supabase SQL editor

CREATE TABLE IF NOT EXISTS platform_settings (
  key         TEXT PRIMARY KEY,
  value       TEXT,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Only service role (super admin API) can read/write — no RLS needed
-- but we disable RLS explicitly to be safe
ALTER TABLE platform_settings DISABLE ROW LEVEL SECURITY;

-- Storage bucket for platform assets (logo, etc.)
INSERT INTO storage.buckets (id, name, public)
VALUES ('platform-assets', 'platform-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read of platform-assets
CREATE POLICY "Public read platform-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'platform-assets');
