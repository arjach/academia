import { NextResponse } from 'next/server'
import { sb } from '@/lib/supabase/server'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const next = url.searchParams.get('next') ?? '/panel'
  if (code) await (await sb()).auth.exchangeCodeForSession(code)
  return NextResponse.redirect(new URL(next.startsWith('/') && !next.startsWith('//') ? next : '/panel', url.origin))
}
