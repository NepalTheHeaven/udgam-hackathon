-- ============================================================================
-- UDGAM National Level Hackathon — Supabase PostgreSQL Schema
-- Project: Udgam Hackathon (ref: sxdbodxgeiiuazpzodwu)
-- Organizer: Birendra IT Club, Birendra Multiple Campus, Chitwan, Nepal
--
-- Security Model:
--   - RLS is enabled on all tables with ZERO public SELECT/UPDATE/DELETE/INSERT
--     policies so participant PII is never readable by anon/authenticated clients.
--   - Public submissions execute exclusively through atomic SECURITY DEFINER
--     RPC functions with pinned search_path = public.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Team Registrations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.team_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_name text NOT NULL,
  college_name text NOT NULL,
  track_preference text NOT NULL DEFAULT 'Decide Later / TBA',
  leader_email text NOT NULL,
  status text NOT NULL DEFAULT 'registered',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS team_registrations_team_name_ci_idx
  ON public.team_registrations ((lower(trim(team_name))));

CREATE UNIQUE INDEX IF NOT EXISTS team_registrations_leader_email_ci_idx
  ON public.team_registrations ((lower(trim(leader_email))));

-- ----------------------------------------------------------------------------
-- 2. Team Members (2-4 per squad, FK cascade)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.team_registrations(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  is_leader boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS team_members_email_ci_idx
  ON public.team_members ((lower(trim(email))));

CREATE INDEX IF NOT EXISTS team_members_team_id_idx
  ON public.team_members (team_id);

-- ----------------------------------------------------------------------------
-- 3. Event Reveal Subscribers (Theme / Tracks / Venue TBA alerts)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.event_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  full_name text,
  notify_preferences text[] NOT NULL DEFAULT ARRAY['theme', 'tracks', 'venue']::text[],
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS event_subscribers_email_ci_idx
  ON public.event_subscribers ((lower(trim(email))));

-- ----------------------------------------------------------------------------
-- 4. Row-Level Security (Strict Zero-Leak Posture)
-- ----------------------------------------------------------------------------
ALTER TABLE public.team_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_subscribers ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.team_registrations FROM anon, authenticated;
REVOKE ALL ON TABLE public.team_members FROM anon, authenticated;
REVOKE ALL ON TABLE public.event_subscribers FROM anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Atomic Team Registration RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_hackathon_team(
  p_team_name text,
  p_college_name text,
  p_track_preference text,
  p_members jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team_name text := trim(coalesce(p_team_name, ''));
  v_college_name text := trim(coalesce(p_college_name, ''));
  v_track_preference text := coalesce(nullif(trim(coalesce(p_track_preference, '')), ''), 'Decide Later / TBA');
  v_member_count int;
  v_distinct_email_count int;
  v_leader_count int;
  v_leader_email text;
  v_registration_id uuid;
  v_constraint_name text;
  v_member record;
BEGIN
  IF char_length(v_team_name) < 2 OR char_length(v_team_name) > 80 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_PAYLOAD',
      'error', 'Team name must be between 2 and 80 characters.'
    );
  END IF;

  IF char_length(v_college_name) < 2 OR char_length(v_college_name) > 140 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_PAYLOAD',
      'error', 'College or institution name must be between 2 and 140 characters.'
    );
  END IF;

  IF p_members IS NULL OR jsonb_typeof(p_members) <> 'array' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_PAYLOAD',
      'error', 'Members must be provided as a list of 2 to 4 squad members.'
    );
  END IF;

  v_member_count := jsonb_array_length(p_members);
  IF v_member_count < 2 OR v_member_count > 4 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_PAYLOAD',
      'error', 'A team must have between 2 and 4 members.'
    );
  END IF;

  FOR v_member IN
    SELECT
      trim(coalesce(m."fullName", '')) AS full_name,
      lower(trim(coalesce(m.email, ''))) AS email,
      trim(coalesce(m.phone, '')) AS phone,
      coalesce(m."isLeader", false) AS is_leader
    FROM jsonb_to_recordset(p_members) AS m(
      "fullName" text,
      email text,
      phone text,
      "isLeader" boolean
    )
  LOOP
    IF char_length(v_member.full_name) < 2 THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'INVALID_PAYLOAD',
        'error', 'Every squad member must have a valid full name.'
      );
    END IF;

    IF v_member.email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'INVALID_PAYLOAD',
        'error', 'Every squad member must have a valid email address.'
      );
    END IF;

    IF char_length(regexp_replace(v_member.phone, '[^0-9]', '', 'g')) < 7 THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'INVALID_PAYLOAD',
        'error', 'Every squad member must have a valid phone number.'
      );
    END IF;
  END LOOP;

  SELECT
    count(DISTINCT lower(trim(coalesce(m.email, '')))),
    count(*) FILTER (WHERE coalesce(m."isLeader", false) = true),
    max(lower(trim(coalesce(m.email, '')))) FILTER (WHERE coalesce(m."isLeader", false) = true)
  INTO
    v_distinct_email_count,
    v_leader_count,
    v_leader_email
  FROM jsonb_to_recordset(p_members) AS m(
    email text,
    "isLeader" boolean
  );

  IF v_distinct_email_count <> v_member_count THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_PAYLOAD',
      'error', 'Each member in the same team must use a unique email address.'
    );
  END IF;

  IF v_leader_count <> 1 OR v_leader_email IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_PAYLOAD',
      'error', 'Exactly one team member must be designated as Team Leader.'
    );
  END IF;

  -- Pre-check case-insensitive duplicates for crisp user feedback
  IF EXISTS (
    SELECT 1
    FROM public.team_registrations tr
    WHERE lower(trim(tr.team_name)) = lower(v_team_name)
  ) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'TEAM_NAME_TAKEN',
      'error', 'This team name is already registered. Please choose a different team name.'
    );
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.team_registrations tr
    WHERE lower(trim(tr.leader_email)) = v_leader_email
  ) OR EXISTS (
    SELECT 1
    FROM public.team_members tm
    JOIN jsonb_to_recordset(p_members) AS m(email text)
      ON lower(trim(tm.email)) = lower(trim(coalesce(m.email, '')))
  ) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'EMAIL_ALREADY_REGISTERED',
      'error', 'One or more member emails are already registered with another team.'
    );
  END IF;

  -- Atomic insert block with race-condition protection
  BEGIN
    INSERT INTO public.team_registrations (
      team_name,
      college_name,
      track_preference,
      leader_email,
      status
    )
    VALUES (
      v_team_name,
      v_college_name,
      v_track_preference,
      v_leader_email,
      'registered'
    )
    RETURNING id INTO v_registration_id;

    INSERT INTO public.team_members (
      team_id,
      full_name,
      email,
      phone,
      is_leader
    )
    SELECT
      v_registration_id,
      trim(m."fullName"),
      lower(trim(m.email)),
      trim(m.phone),
      coalesce(m."isLeader", false)
    FROM jsonb_to_recordset(p_members) AS m(
      "fullName" text,
      email text,
      phone text,
      "isLeader" boolean
    );
  EXCEPTION
    WHEN unique_violation THEN
      GET STACKED DIAGNOSTICS v_constraint_name = CONSTRAINT_NAME;
      IF v_constraint_name = 'team_registrations_team_name_ci_idx' THEN
        RETURN jsonb_build_object(
          'ok', false,
          'code', 'TEAM_NAME_TAKEN',
          'error', 'This team name is already registered. Please choose a different team name.'
        );
      END IF;

      RETURN jsonb_build_object(
        'ok', false,
        'code', 'EMAIL_ALREADY_REGISTERED',
        'error', 'One or more member emails are already registered with another team.'
      );
  END;

  RETURN jsonb_build_object(
    'ok', true,
    'registration_id', v_registration_id,
    'team_name', v_team_name
  );
END;
$$;

REVOKE ALL ON FUNCTION public.register_hackathon_team(text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_hackathon_team(text, text, text, jsonb) TO anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 6. Idempotent Event Reveal Subscription RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.subscribe_event_updates(
  p_email text,
  p_full_name text DEFAULT NULL,
  p_notify_preferences text[] DEFAULT ARRAY['theme', 'tracks', 'venue']::text[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
  v_full_name text := nullif(trim(coalesce(p_full_name, '')), '');
  v_prefs text[] := coalesce(nullif(p_notify_preferences, '{}'::text[]), ARRAY['theme', 'tracks', 'venue']::text[]);
  v_inserted_id uuid;
BEGIN
  IF v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_PAYLOAD',
      'error', 'Please enter a valid email address.'
    );
  END IF;

  INSERT INTO public.event_subscribers (
    email,
    full_name,
    notify_preferences
  )
  VALUES (
    v_email,
    v_full_name,
    v_prefs
  )
  ON CONFLICT ((lower(trim(email)))) DO NOTHING
  RETURNING id INTO v_inserted_id;

  RETURN jsonb_build_object(
    'ok', true,
    'already_subscribed', (v_inserted_id IS NULL)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.subscribe_event_updates(text, text, text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.subscribe_event_updates(text, text, text[]) TO anon, authenticated, service_role;
