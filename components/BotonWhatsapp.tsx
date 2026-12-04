'use client'
import { usePathname } from 'next/navigation'
import { linkWhatsapp } from '@/lib/marca'

// Botón flotante de consultas. No aparece en el admin, en el panel de profes ni mientras el alumno practica o rinde.
const OCULTO = ['/admin', '/profe', '/practica', '/tp-online', '/material', '/diagnostico']

export default function BotonWhatsapp() {
  const ruta = usePathname() ?? '/'
  const href = linkWhatsapp(ruta.startsWith('/tienda') ? 'Hola, tengo una consulta antes de comprar en Academia Parábola.' : undefined)
  if (!href || OCULTO.some((p) => ruta.startsWith(p))) return null
  return (
    <a className={ruta.startsWith('/tienda') ? 'wa-flotante compacto' : 'wa-flotante'} href={href} target="_blank" rel="noopener" aria-label="Consultanos por WhatsApp">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20l1.3-3.6A8 8 0 1 1 8.6 19L4 20z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 9.5c.3 2 2 3.8 4.2 4.4l1.1-1.1 1.7.8-.4 1.6c-3.6.3-7.4-3.3-7.1-7l1.6-.4.8 1.7L9 9.5z" fill="currentColor" />
      </svg>
      <span>Consultas</span>
    </a>
  )
}
