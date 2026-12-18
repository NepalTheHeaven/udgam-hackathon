import { NextResponse, connection } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase';

export async function GET() {
  await connection();

  try {
    return NextResponse.json(
      {
        ok: true,
        service: 'udgam-hackathon',
        supabaseConfigured: isSupabaseConfigured(),
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[api/health] Unexpected error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'Health check failed.',
      },
      { status: 500 }
    );
  }
}
