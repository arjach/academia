import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion'
import { Cuaderno, LogoMark } from '../componentes'
import { C, F } from '../marca'

// Fondos para que las profes dibujen con la tableta.
// Cuadro 0: limpio. Cuadro 1: con las zonas donde Instagram tapa el dibujo.
export function Lienzo() {
  const i = useCurrentFrame()
  const { height } = useVideoConfig()
  const reel = height > 1500
  const arriba = reel ? 250 : 110
  const abajo = reel ? 380 : 120
  const derecha = reel ? 120 : 80
  const zona = { position: 'absolute' as const, background: 'rgba(214,106,60,.16)', border: '3px dashed rgba(214,106,60,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.titulo, fontWeight: 800, fontSize: 30, color: '#B2532A' }
  return (
    <Cuaderno>
      <div style={{ position: 'absolute', left: 80, top: arriba + 24, display: 'flex', alignItems: 'center', gap: 14 }}>
        <LogoMark size={52} />
        <span style={{ fontFamily: F.titulo, fontWeight: 800, fontSize: 30, color: C.verde }}>La profe Patri explica</span>
      </div>
      {i === 1 && (
        <AbsoluteFill>
          <div style={{ ...zona, left: 0, right: 0, top: 0, height: arriba }}>{reel ? 'No dibujes acá: lo tapa Instagram' : 'Margen: dejalo libre'}</div>
          <div style={{ ...zona, left: 0, right: 0, bottom: 0, height: abajo }}>{reel ? 'No dibujes acá: van los subtítulos' : 'Margen: dejalo libre'}</div>
          <div style={{ ...zona, right: 0, top: arriba, bottom: abajo, width: derecha, writingMode: 'vertical-rl', fontSize: 24 }}>{reel ? 'Botones' : 'Margen'}</div>
        </AbsoluteFill>
      )}
    </Cuaderno>
  )
}
