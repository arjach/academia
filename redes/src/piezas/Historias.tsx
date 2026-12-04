import type { ReactNode } from 'react'
import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { Cuaderno } from '../componentes'
import { useFuentes } from '../fuentes'
import { C, F } from '../marca'

// Historias para la destacada "Quiénes somos" (1080×1920). Zona segura: 250 px arriba y 340 abajo.
function Marco({ children, oscuro = false }: { children: ReactNode; oscuro?: boolean }) {
  useFuentes()
  const cont = <AbsoluteFill style={{ padding: '280px 90px 360px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 44 }}>{children}</AbsoluteFill>
  return oscuro ? <AbsoluteFill style={{ background: C.verde, color: '#FFF7EC', fontFamily: F.texto }}>{cont}</AbsoluteFill> : <Cuaderno>{cont}</Cuaderno>
}

const H = ({ children, color = C.verde, size = 104 }: { children: ReactNode; color?: string; size?: number }) => (
  <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: -1.5, color }}>{children}</div>
)
const T = ({ children, size = 52 }: { children: ReactNode; size?: number }) => <div style={{ fontSize: size, lineHeight: 1.35 }}>{children}</div>
const Chip = ({ children }: { children: ReactNode }) => (
  <span style={{ alignSelf: 'flex-start', fontFamily: F.titulo, fontWeight: 800, fontSize: 44, color: '#6B4A08', background: '#FCEFD2', borderRadius: 999, padding: '8px 30px' }}>{children}</span>
)
const Iniciales = ({ t }: { t: string }) => (
  <div style={{ width: 300, height: 300, borderRadius: '50%', background: C.pizarron, color: '#FFF7EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.titulo, fontWeight: 800, fontSize: 120, border: `10px solid ${C.cuadricula}` }}>{t}</div>
)

export function QS() {
  const i = useCurrentFrame()
  const slides = [
    <Marco key={0}>
      <svg width="220" height="170" viewBox="0 0 64 50">
        <path d="M6 46 Q32 -14 58 46" fill="none" stroke={C.pizarron} strokeWidth="6" strokeLinecap="round" />
        <circle cx="32" cy="16" r="6" fill={C.vertice} />
      </svg>
      <H size={120}>Somos una familia que enseña</H>
      <T>Dos hermanas profesoras y el hijo de una de ellas, en Bahía Blanca.</T>
    </Marco>,
    <Marco key={1}>
      <Iniciales t="PP" />
      <H>Patricia Pérez</H>
      <Chip>Profesora · Mamá de Juan Pablo</Chip>
      <T>Docente jubilada. Nunca dejó de enseñar: sigue dando clases particulares como siempre, sentada al lado y con el cuaderno abierto.</T>
    </Marco>,
    <Marco key={2}>
      <Iniciales t="RP" />
      <H>Romina Pérez</H>
      <Chip>Profesora · Hermana de Patricia</Chip>
      <T>Docente. Da clases particulares cara a cara, hasta que el ejercicio sale. Junto con Patricia, corrige lo que entregás.</T>
    </Marco>,
    <Marco key={3}>
      <Iniciales t="JP" />
      <H>Juan Pablo Aranda</H>
      <Chip>Hijo de Patricia · Sobrino de Romina</Chip>
      <T>No da clases: armó la plataforma, los juegos y los videos para que lo que ellas enseñan llegue a más chicos.</T>
    </Marco>,
    <Marco key={4} oscuro>
      <H color="#FFF7EC" size={96}>Lo que no cambia</H>
      <T>Detrás de cada corrección hay una profe de verdad.</T>
      <T>Podés preguntar cuando te trabás.</T>
      <T>Seguimos dando clases en persona, en Washington 990.</T>
      <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 52, color: C.tinta, background: C.vertice, borderRadius: 20, padding: '18px 32px', alignSelf: 'flex-start', marginTop: 20 }}>academiaparabola.com.ar</div>
    </Marco>,
  ]
  return slides[i]
}
