import Link from 'next/link'
import { JUEGOS_INFO } from '@/lib/juegos'

const DIBUJOS: Record<string, React.ReactNode> = {
  embocar: <><path d="M10 70 Q50 -10 92 62" fill="none" stroke="#B3412E" strokeWidth="3" strokeDasharray="5 5" /><circle cx="92" cy="62" r="6" fill="#F2B544" stroke="#1E3D27" strokeWidth="2" /><ellipse cx="96" cy="70" rx="12" ry="3.5" fill="none" stroke="#B3412E" strokeWidth="3" /><line x1="0" x2="120" y1="74" y2="74" stroke="#2F5D3A" strokeWidth="3" /></>,
  contrarreloj: <><circle cx="60" cy="42" r="30" fill="#FCEFD2" stroke="#2F5D3A" strokeWidth="3" /><line x1="60" y1="42" x2="60" y2="22" stroke="#1E3D27" strokeWidth="3" strokeLinecap="round" /><line x1="60" y1="42" x2="76" y2="50" stroke="#B3412E" strokeWidth="3" strokeLinecap="round" /><rect x="54" y="4" width="12" height="6" rx="2" fill="#2F5D3A" /></>,
  recta: <><path d="M6 70 L114 10" stroke="#F2B544" strokeWidth="10" strokeLinecap="round" opacity=".8" /><path d="M6 64 L114 18" stroke="#2F5D3A" strokeWidth="3.5" strokeLinecap="round" /><line x1="60" y1="0" x2="60" y2="80" stroke="#9AAA9D" /><line x1="0" y1="40" x2="120" y2="40" stroke="#9AAA9D" /></>,
  ordenar: <>{['−½', '0,3', '√2', 'π'].map((t, i) => <g key={t}><rect x={4 + i * 29} y={22} width={25} height={30} rx={6} fill={i === 3 ? '#F2B544' : '#EAF2EA'} stroke="#2F5D3A" strokeWidth="2" /><text x={16.5 + i * 29} y={42} fontSize="12" textAnchor="middle" fontWeight="800" fill="#1E3D27" fontFamily="var(--display)">{t}</text></g>)}</>,
}

export default function JuegosTarjetas() {
  return (
    <div className="juegos-grilla">
      {JUEGOS_INFO.map((j) => (
        <Link key={j.id} href={`/juegos/${j.id}`} className="juego-tarjeta">
          <svg viewBox="0 0 120 80" aria-hidden>{DIBUJOS[j.id]}</svg>
          <span className="juego-tema">{j.tema}</span>
          <strong>{j.titulo}</strong>
          <span>{j.bajada}</span>
        </Link>
      ))}
    </div>
  )
}
