import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PRIVADAS = ['/panel', '/material', '/entregas', '/profe', '/admin', '/clases', '/cuaderno', '/checkin', '/practica', '/tp-online', '/consultas']

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req })
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error('Faltan NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY: cargarlas en Vercel y volver a desplegar')
    return res
  }
  const s = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options?: any }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value))
        res = NextResponse.next({ request: req })
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
      },
    },
  })
  let user = null
  try {
    user = (await s.auth.getUser()).data.user
  } catch (e) {
    console.error('Supabase no respondió en el middleware', e)
    return res
  }
  if (!user && PRIVADAS.some((p) => req.nextUrl.pathname.startsWith(p))) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', req.nextUrl.pathname)
    return NextResponse.redirect(url)
  }
  return res
}

export const config = { matcher: ['/((?!_next|api/webhooks|favicon.ico|.*\\.(?:png|jpg|svg|mp4)$).*)'] }
