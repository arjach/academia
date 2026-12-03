import Link from 'next/link'
import { sbAdmin } from '@/lib/supabase/server'

export const metadata = { robots: { index: false } }

export default async function Baja({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams
  if (t && /^[0-9a-f-]{36}$/.test(t)) await sbAdmin().from('curso_suscriptores').update({ baja: true }).eq('token', t)
  return (
    <main style={{ maxWidth: 560 }}>
      <h1>Listo, no te mandamos más mails del curso</h1>
      <p>Si cambiás de idea, podés <Link href="/curso-gratis">anotarte de nuevo</Link> y seguís desde donde quedaste.</p>
    </main>
  )
}
