import { NextResponse } from 'next/server';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { formatZodFieldErrors, registrationSchema } from '@/lib/validation';

interface RegisterRpcResult {
  ok: boolean;
  registration_id?: string;
  team_name?: string;
  code?: 'TEAM_NAME_TAKEN' | 'EMAIL_ALREADY_REGISTERED' | 'INVALID_PAYLOAD';
  error?: string;
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid JSON request body.',
      },
      { status: 400 }
    );
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = formatZodFieldErrors(parsed.error);
    const firstError =
      Object.values(fieldErrors)[0] ?? 'Please check your registration details and try again.';

    return NextResponse.json(
      {
        ok: false,
        error: firstError,
        fieldErrors,
      },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Registration service is not configured yet.',
      },
      { status: 500 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { teamName, collegeName, trackPreference, members } = parsed.data;

    const { data, error } = await supabase.rpc('register_hackathon_team', {
      p_team_name: teamName,
      p_college_name: collegeName,
      p_track_preference: trackPreference,
      p_members: members,
    });

    if (error) {
      console.error('[api/register] Supabase RPC error:', error.message);
      return NextResponse.json(
        {
          ok: false,
          error: 'Unable to complete team registration right now. Please try again.',
        },
        { status: 500 }
      );
    }

    const result = data as RegisterRpcResult | null;
    if (!result) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Unexpected empty response from registration service.',
        },
        { status: 500 }
      );
    }

    if (!result.ok) {
      const errorMessage = result.error ?? 'Registration could not be completed.';

      if (result.code === 'TEAM_NAME_TAKEN') {
        return NextResponse.json(
          {
            ok: false,
            error: errorMessage,
            fieldErrors: { teamName: errorMessage },
          },
          { status: 409 }
        );
      }

      if (result.code === 'EMAIL_ALREADY_REGISTERED') {
        return NextResponse.json(
          {
            ok: false,
            error: errorMessage,
            fieldErrors: { members: errorMessage },
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          ok: false,
          error: errorMessage,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        registrationId: result.registration_id,
        teamName: result.team_name ?? teamName,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[api/register] Unexpected error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'An unexpected error occurred while registering your team.',
      },
      { status: 500 }
    );
  }
}
