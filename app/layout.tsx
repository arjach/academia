import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import 'katex/dist/katex.min.css'
import './globals.css'
import Link from 'next/link'
import Logo from '@/components/Logo'
import { MARCA, linkWhatsapp } from '@/lib/marca'
import BotonWhatsapp from '@/components/BotonWhatsapp'

const titulo = `${MARCA.nombre} | Ingreso a la universidad`
const descripcion = 'Diagnóstico gratis de matemática y física para el ingreso a la universidad. Material completo y profesoras que corrigen tu trabajo. Con los temarios de la UNS y la UTN Bahía Blanca.'

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: titulo,
  description: descripcion,
  openGraph: {
    title: titulo,
    description: descripcion,
    siteName: MARCA.nombre,
    locale: 'es_AR',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: `${MARCA.nombre}: llegá al ingreso sabiendo qué estudiar` }],
  },
  twitter: { card: 'summary_large_image', title: titulo, description: descripcion, images: ['/og.png'] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const wa = linkWhatsapp()
  return (
    <html lang="es">
      <body>
        <header className="top">
          <div className="top-in">
            <Logo />
            <nav aria-label="Principal">
              <Link href="/diagnostico">Diagnóstico</Link>
              <Link href="/temario" className="nav-opc">Temario</Link>
              <Link href="/juegos" className="nav-opc">Juegos</Link>
              <Link href="/quienes-somos"><span className="nav-largo">Quiénes somos</span><span className="nav-corto">Nosotros</span></Link>
              <Link href="/tienda">Precios</Link>
              <Link href="/panel" className="nav-panel">Mi panel</Link>
            </nav>
          </div>
        </header>
        {children}
        <BotonWhatsapp />
        <footer className="pie">
          <div className="pie-in">
            <p className="pie-marca">{MARCA.nombre}</p>
            <p>Matemática y física para el ingreso a la universidad. Desde Bahía Blanca, para estudiar desde donde estés.</p>
            {wa && <p><a href={wa}>Escribinos por WhatsApp</a></p>}
            <nav className="pie-links" aria-label="Más">
              <Link href="/quienes-somos">Quiénes somos</Link>
              <Link href="/curso-gratis">Curso gratis</Link>
              <Link href="/clase-gratis">Clase abierta</Link>
              <Link href="/grupos-de-estudio">Grupos de estudio</Link>
              <Link href="/juegos">Juegos</Link>
              <Link href="/grupos">Grupos y colegios</Link>
            </nav>
            <nav className="pie-legal" aria-label="Información legal">
              <Link href="/terminos">Términos y condiciones</Link>
              <Link href="/privacidad">Privacidad</Link>
              <Link href="/arrepentimiento" className="btn-arrepentimiento">Botón de arrepentimiento</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  )
}
