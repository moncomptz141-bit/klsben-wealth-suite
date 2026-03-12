-- ── Profiles table ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id                UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  nom               TEXT,
  email             TEXT,
  telephone         TEXT,
  date_naissance    DATE,
  adresse           TEXT,
  ville             TEXT,
  code_postal       TEXT,
  pays              TEXT DEFAULT 'France',
  code_pin          TEXT,
  identifiant_client TEXT UNIQUE,
  date_inscription  TIMESTAMP WITH TIME ZONE DEFAULT now(),
  statut_compte     TEXT DEFAULT 'en_attente'
                    CHECK (statut_compte IN ('en_attente', 'actif', 'suspendu')),
  documents_upload  JSONB DEFAULT '[]'::jsonb,
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id);

-- Allow anon insert so newly signed-up (unconfirmed) users can create profiles
CREATE POLICY "Anon can insert profile"
  ON public.profiles FOR INSERT TO anon
  WITH CHECK (true);

-- ── OTP codes table ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.otp_codes (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email       TEXT NOT NULL,
  code        TEXT NOT NULL,
  expires_at  TIMESTAMP WITH TIME ZONE NOT NULL,
  used        BOOLEAN DEFAULT false,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert OTP"
  ON public.otp_codes FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read OTP"
  ON public.otp_codes FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can update OTP"
  ON public.otp_codes FOR UPDATE TO anon, authenticated
  USING (true);
