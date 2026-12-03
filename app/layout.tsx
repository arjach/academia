import './globals.css'
import 'katex/dist/katex.min.css'
import Link from 'next/link'
import { MARCA } from '@/lib/marca'

export const metadata = { title: `${MARCA.nombre} — Ingreso a la universidad`, description: MARCA.bajada }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="top">
          <Link href="/" className="marca">{MARCA.nombre}</Link>
          <nav>
            <Link href="/diagnostico">Diagnóstico</Link>
            <Link href="/tienda">Tienda</Link>
            <Link href="/panel">Mi panel</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  )
}
