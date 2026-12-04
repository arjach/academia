import katex from 'katex'
import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion'
import { evolvePath } from '@remotion/paths'
import { C, F, NOMBRE, SITIO } from './marca'
import { useFuentes } from './fuentes'

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

// Entrada suave desde un cuadro dado (0 → 1).
export function useEntrada(desde = 0, damping = 200) {
  const f = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: f - desde, fps, config: { damping } })
}

// Avance lineal 0 → 1 entre dos cuadros.
export function useAvance(desde: number, hasta: number, easing = Easing.inOut(Easing.cubic)) {
  const f = useCurrentFrame()
  return interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing })
}

// Fondo de cuaderno cuadriculado que se desplaza 1 px por cuadro.
export function Cuaderno({ children, paso = 54 }: { children?: ReactNode; paso?: number }) {
  useFuentes()
  const f = useCurrentFrame()
  const linea = `${C.cuadricula}`
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.papel,
        backgroundImage: `linear-gradient(${linea} 2px, transparent 2px), linear-gradient(90deg, ${linea} 2px, transparent 2px)`,
        backgroundSize: `${paso}px ${paso}px`,
        backgroundPosition: `0 ${-f}px`,
        fontFamily: F.texto,
        color: C.tinta,
      }}
    >
      {children}
    </AbsoluteFill>
  )
}

// Logo: parábola con el punto amarillo en el vértice.
export function LogoMark({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="30" fill={C.pizarron} />
      <path d="M14 51 L50 51" stroke="#FFF7EC" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M12 48 Q31 2 52 47" fill="none" stroke="#FFF7EC" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="31.5" cy="25" r="5.5" fill={C.vertice} />
    </svg>
  )
}

// La firma: la parábola se dibuja en 20 cuadros y el punto cae al vértice.
export function ParabolaIntro({ desde = 0, size = 360 }: { desde?: number; size?: number }) {
  const f = useCurrentFrame()
  const { fps } = useVideoConfig()
  const d = 'M12 48 Q31 2 52 47'
  const t = interpolate(f - desde, [0, 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
  const caida = spring({ frame: f - desde - 16, fps, config: { damping: 9, mass: 0.6 } })
  const ev = evolvePath(t, d)
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ overflow: 'visible' }}>
      <circle cx="32" cy="32" r="30" fill={C.pizarron} opacity={interpolate(f - desde, [0, 8], [0, 1], clamp)} />
      <path d={d} fill="none" stroke="#FFF7EC" strokeWidth="4.5" strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      <circle cx="31.5" cy={interpolate(caida, [0, 1], [-14, 25])} r="5.5" fill={C.vertice} opacity={f - desde > 15 ? 1 : 0} />
    </svg>
  )
}

// Un path SVG que se dibuja de a poco.
export function Trazo({ d, desde, hasta, color = C.pizarron, grosor = 10, w = 1080, h = 1920, style }: { d: string; desde: number; hasta: number; color?: string; grosor?: number; w?: number; h?: number; style?: CSSProperties }) {
  const t = useAvance(desde, hasta)
  const ev = evolvePath(t, d)
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style }}>
      <path d={d} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
    </svg>
  )
}

// Texto grande que entra palabra por palabra.
export function Titulo({ texto, desde = 0, size = 96, color = C.verde, align = 'center', style, paso = 4 }: { texto: string; desde?: number; size?: number; color?: string; align?: 'center' | 'left'; style?: CSSProperties; paso?: number }) {
  const f = useCurrentFrame()
  const { fps } = useVideoConfig()
  const palabras = texto.split(' ')
  return (
    <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: size, lineHeight: 1.08, color, textAlign: align, letterSpacing: -1, ...style }}>
      {palabras.map((p, i) => {
        const e = spring({ frame: f - desde - i * paso, fps, config: { damping: 200 } })
        return (
          <span key={i} style={{ display: 'inline-block', opacity: e, transform: `translateY(${(1 - e) * 40}px)`, marginRight: '0.26em' }}>
            {p}
          </span>
        )
      })}
    </div>
  )
}

// Aparición simple (opacidad y un poco de desplazamiento).
export function Aparece({ desde = 0, children, dy = 30, style }: { desde?: number; children: ReactNode; dy?: number; style?: CSSProperties }) {
  const e = useEntrada(desde)
  return <div style={{ opacity: e, transform: `translateY(${(1 - e) * dy}px)`, ...style }}>{children}</div>
}

export function tex(t: string, display = false) {
  return katex.renderToString(t, { throwOnError: false, displayMode: display, output: 'html' })
}

// Tarjeta con una fórmula. Cada parte puede tacharse en rojo desde un cuadro.
export function Formula({ partes, size = 84, desde = 0, style, fondo = '#fff' }: { partes: { tex: string; tachar?: number; color?: string; desde?: number }[]; size?: number; desde?: number; style?: CSSProperties; fondo?: string }) {
  const f = useCurrentFrame()
  const e = useEntrada(desde)
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.18, background: fondo, border: `4px solid ${C.cuadricula}`, borderRadius: 28, padding: `${size * 0.35}px ${size * 0.5}px`, boxShadow: `0 10px 0 ${C.cuadricula}`, fontSize: size, color: C.tinta, opacity: e, transform: `scale(${0.92 + 0.08 * e})`, ...style }}>
      {partes.map((p, i) => {
        const vis = p.desde === undefined ? 1 : interpolate(f, [p.desde, p.desde + 10], [0, 1], clamp)
        const tach = p.tachar === undefined ? 0 : interpolate(f, [p.tachar, p.tachar + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', color: p.color, opacity: vis, transform: `translateY(${(1 - vis) * 20}px)` }}>
            <span dangerouslySetInnerHTML={{ __html: tex(p.tex) }} />
            {p.tachar !== undefined && (
              <svg style={{ position: 'absolute', left: '-8%', top: 0, width: '116%', height: '100%', overflow: 'visible' }} viewBox="0 0 100 100" preserveAspectRatio="none">
                <line x1="0" y1="78" x2={100 * tach} y2={78 - 56 * tach} stroke={C.rojo} strokeWidth="9" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: size * 0.1 }} />
              </svg>
            )}
          </span>
        )
      })}
    </div>
  )
}

// Chip de "✗ Mal" o "✓ Bien" con un pequeño rebote.
export function Marca({ bien, desde = 0, size = 64, style }: { bien: boolean; desde?: number; size?: number; style?: CSSProperties }) {
  const e = useEntrada(desde, 11)
  return (
    <div style={{ display: 'inline-block', fontFamily: F.titulo, fontWeight: 800, fontSize: size, color: '#fff', background: bien ? C.bien : C.rojo, borderRadius: 999, padding: `${size * 0.18}px ${size * 0.55}px`, transform: `scale(${e}) rotate(${(1 - e) * -8}deg)`, ...style }}>
      {bien ? '✓ Bien' : '✗ Mal'}
    </div>
  )
}

// Número que sube o baja.
export function Contador({ de, a, desde, hasta, decimales = 0, sufijo = '', style }: { de: number; a: number; desde: number; hasta: number; decimales?: number; sufijo?: string; style?: CSSProperties }) {
  const f = useCurrentFrame()
  const v = interpolate(f, [desde, hasta], [de, a], { ...clamp, easing: Easing.out(Easing.cubic) })
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{v.toFixed(decimales).replace('.', ',')}{sufijo}</span>
}

// Cierre: logo, nombre, llamado a la acción y sitio.
export function Cierre({ cta }: { cta: string }) {
  const f = useCurrentFrame()
  const { height } = useVideoConfig()
  const e = useEntrada(14)
  const e2 = useEntrada(24)
  return (
    <Cuaderno>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', padding: height > 1500 ? '250px 120px 380px 80px' : '80px', gap: 40 }}>
        <ParabolaIntro size={300} />
        <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 76, color: C.verde, opacity: e, transform: `translateY(${(1 - e) * 20}px)` }}>{NOMBRE}</div>
        <div style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 58, color: C.tinta, background: C.vertice, borderRadius: 24, padding: '22px 40px', textAlign: 'center', opacity: e2, transform: `scale(${0.9 + 0.1 * e2})` }}>{cta}</div>
        <div style={{ fontSize: 46, color: C.pizarron, fontWeight: 700, opacity: interpolate(f, [30, 42], [0, 1], clamp) }}>{SITIO}</div>
      </AbsoluteFill>
    </Cuaderno>
  )
}

// Plantilla de slide de carrusel 1080×1350.
export function Slide({ n, total, children, fuente = true, pie }: { n: number; total: number; children: ReactNode; fuente?: boolean; pie?: string }) {
  return (
    <Cuaderno>
      <AbsoluteFill style={{ padding: '96px 90px 150px', display: 'flex', flexDirection: 'column', gap: 36 }}>{children}</AbsoluteFill>
      <div style={{ position: 'absolute', left: 90, bottom: 60, display: 'flex', alignItems: 'center', gap: 16 }}>
        <LogoMark size={56} />
        {fuente && <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 30, color: C.verde }}>{NOMBRE}</span>}
      </div>
      {pie && <div style={{ position: 'absolute', left: 90, right: 200, bottom: 128, fontSize: 24, color: C.gris }}>{pie}</div>}
      <div style={{ position: 'absolute', right: 90, bottom: 68, fontFamily: F.titulo, fontWeight: 800, fontSize: 30, color: C.gris }}>{n}/{total}</div>
    </Cuaderno>
  )
}

// Recuadro del área útil del reel (dentro de las zonas seguras).
export function Seguro({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const { height } = useVideoConfig()
  return <AbsoluteFill style={{ padding: height > 1500 ? '250px 120px 380px 80px' : '110px 80px 120px 80px', ...style }}>{children}</AbsoluteFill>
}
