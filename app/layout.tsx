import './globals.css'
import 'katex/dist/katex.min.css'
import Link from 'next/link'

export const metadata = { title: 'Academia — Ingreso a la universidad', description: 'Matemática y física para el ingreso a la UNS y la UTN' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="top">
          <Link href="/" className="marca">Academia</Link>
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
