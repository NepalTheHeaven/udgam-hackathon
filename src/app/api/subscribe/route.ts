import { NextResponse } from 'next/server';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { formatZodFieldErrors, subscribeSchema } from '@/lib/validation';

interface SubscribeRpcResult {
  ok: boolean;
  already_subscribed?: boolean;
  code?: 'INVALID_PAYLOAD';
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

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = formatZodFieldErrors(parsed.error);
    const firstError = Object.values(fieldErrors)[0] ?? 'Please enter a valid email address.';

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
        error: 'Notification service is not configured yet.',
      },
      { status: 500 }
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { email, fullName } = parsed.data;

    const { data, error } = await supabase.rpc('subscribe_event_updates', {
      p_email: email,
      p_full_name: fullName ?? null,
      p_notify_preferences: ['theme', 'tracks', 'venue'],
    });

    if (error) {
      console.error('[api/subscribe] Supabase RPC error:', error.message);
      return NextResponse.json(
        {
          ok: false,
          error: 'Unable to subscribe right now. Please try again.',
        },
        { status: 500 }
      );
    }

    const result = data as SubscribeRpcResult | null;
    if (!result) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Unexpected empty response from notification service.',
        },
        { status: 500 }
      );
    }

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error ?? 'Please enter a valid email address.',
        },
        { status: 400 }
      );
    }

    const alreadySubscribed = Boolean(result.already_subscribed);
    const message = alreadySubscribed
      ? 'You are already on the UDGAM reveal list for Theme, Tracks & Venue updates.'
      : 'You are on the list! We will email you when Theme, Tracks & Venue drop.';

    return NextResponse.json(
      {
        ok: true,
        alreadySubscribed,
        message,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[api/subscribe] Unexpected error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'An unexpected error occurred while saving your subscription.',
      },
      { status: 500 }
    );
  }
}
