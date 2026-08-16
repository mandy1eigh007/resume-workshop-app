-- Resume Workshop App — Supabase schema with RLS
-- Run in: Supabase Dashboard → SQL Editor → New query → paste → Run

-- ===========================
-- profiles
-- ===========================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  preferred_name TEXT NOT NULL DEFAULT '',
  legal_name TEXT,
  city TEXT DEFAULT '',
  state TEXT DEFAULT 'WA',
  phone TEXT,
  email TEXT,
  address TEXT,
  certifications JSONB DEFAULT '[]'::jsonb,
  education JSONB DEFAULT '[]'::jsonb,
  trade_interests JSONB DEFAULT '[]'::jsonb,
  skills_summary TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_profile" ON profiles
  FOR ALL USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ===========================
-- work_history
-- ===========================
CREATE TABLE IF NOT EXISTS work_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  employer TEXT NOT NULL DEFAULT '',
  job_title TEXT NOT NULL DEFAULT '',
  start_date TEXT DEFAULT '',
  end_date TEXT DEFAULT '',
  location TEXT DEFAULT '',
  job_description_text TEXT DEFAULT '',
  student_notes TEXT DEFAULT '',
  extracted_summary TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE work_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_work_history" ON work_history
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_work_history_user_id ON work_history(user_id);

-- ===========================
-- career_summaries
-- ===========================
CREATE TABLE IF NOT EXISTS career_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  summary_text TEXT NOT NULL DEFAULT '',
  source_hash TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE career_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_career_summaries" ON career_summaries
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_career_summaries_user_id ON career_summaries(user_id);

-- ===========================
-- job_targets
-- ===========================
CREATE TABLE IF NOT EXISTS job_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  target_title TEXT DEFAULT '',
  company TEXT DEFAULT '',
  posting_text TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE job_targets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_job_targets" ON job_targets
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_job_targets_user_id ON job_targets(user_id);

-- ===========================
-- generated_documents
-- ===========================
CREATE TABLE IF NOT EXISTS generated_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  job_target_id UUID REFERENCES job_targets ON DELETE SET NULL,
  resume_text TEXT DEFAULT '',
  cover_letter_text TEXT DEFAULT '',
  change_note TEXT DEFAULT '',
  missing_info_checklist TEXT DEFAULT '',
  model_used TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE generated_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_generated_documents" ON generated_documents
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_generated_documents_user_id ON generated_documents(user_id);
