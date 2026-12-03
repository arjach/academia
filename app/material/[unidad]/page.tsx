import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { usuario } from '@/lib/supabase/server'
import { leerUnidad } from '@/lib/contenido'
import { UNIDADES } from '@/lib/unidades'

export default async function Material({ params }: { params: Promise<{ unidad: string }> }) {
  const codigo = (await params).unidad.toUpperCase()
  if (!UNIDADES[codigo]) notFound()
  const { s, user, perfil } = await usuario()
  if (!user) redirect('/login')

  const staff = perfil?.rol === 'profe' || perfil?.rol === 'admin'
  const { data: acceso } = await s.from('accesos').select('unidad').eq('user_id', user.id).eq('unidad', codigo).maybeSingle()
  const libre = codigo === 'RES'
  if (!acceso && !staff && !libre) {
    return (
      <main>
        <h1>{codigo} — {UNIDADES[codigo]}</h1>
        <p className="card">Todavía no tenés esta unidad. <Link href={`/tienda?unidades=${codigo}`}>Conseguila en la tienda</Link>.</p>
      </main>
    )
  }

  const md = leerUnidad(codigo)
  return (
    <main>
      <p><Link href="/panel">← Mi panel</Link></p>
      <article className="material">
        {md ? <Markdown remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: false }]]} rehypePlugins={[rehypeKatex]}>{md}</Markdown> : <p>El material de esta unidad se está cargando.</p>}
      </article>
    </main>
  )
}
