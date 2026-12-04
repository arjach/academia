// Identidad de Academia Parábola para los videos y carruseles.
export const C = {
  pizarron: '#2F5D3A',
  verde: '#1E3D27',
  tinta: '#24302A',
  vertice: '#F2B544',
  papel: '#FFFDF8',
  cuadricula: '#E3EBE3',
  rojo: '#B3412E',
  azul: '#3C6E91',
  bien: '#2E7D4F',
  gris: '#5B6B60',
}

export const F = {
  titulo: "'Nunito', system-ui, sans-serif",
  texto: "'Atkinson Hyperlegible', system-ui, sans-serif",
}

export const FPS = 30
export const REEL = { width: 1080, height: 1920 }
export const POST = { width: 1080, height: 1350 }
export const SITIO = 'academiaparabola.com.ar'
export const NOMBRE = 'Academia Parábola'

// Zonas seguras del reel: Instagram tapa arriba, abajo y el borde derecho.
export const SEGURA = { arriba: 250, abajo: 380, derecha: 120, izquierda: 80 }

export const s = (seg: number) => Math.round(seg * FPS)
