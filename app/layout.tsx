import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import 'katex/dist/katex.min.css'
import './globals.css'
import Link from 'next/link'
import Logo from '@/components/Logo'
import { MARCA } from '@/lib/marca'

export const metadata = { title: `${MARCA.nombre} | Ingreso a la universidad`, description: MARCA.bajada }

export default function Layout({ children }: { children: React.ReactNode }) {
  const wa = MARCA.whatsapp && `https://wa.me/${MARCA.whatsapp}`
  return (
    <html lang="es">
      <body>
        <header className="top">
          <div className="top-in">
            <Logo />
            <nav aria-label="Principal">
              <Link href="/diagnostico">Diagnóstico</Link>
              <Link href="/tienda">Precios</Link>
              <Link href="/panel" className="nav-panel">Mi panel</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="pie">
          <div className="pie-in">
            <p className="pie-marca">{MARCA.nombre}</p>
            <p>{MARCA.bajada}. Desde Bahía Blanca, para estudiar desde donde estés.</p>
            {wa && <p><a href={wa}>Escribinos por WhatsApp</a></p>}
          </div>
        </footer>
      </body>
    </html>
  )
}
