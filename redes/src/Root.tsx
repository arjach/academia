import { Composition } from 'remotion'
import { FPS, POST, REEL } from './marca'
import { R01, R01_DURACION } from './piezas/R01'
import { R03, R03_DURACION } from './piezas/R03'
import { R04, R04_DURACION } from './piezas/R04'
import { R06, R06_DURACION } from './piezas/R06'
import { R09, R09_DURACION } from './piezas/R09'
import { R12, R12_DURACION } from './piezas/R12'
import { C02, C05, C08, C11, P01 } from './piezas/Carruseles'
import { CR1, CR2, CR3 } from './piezas/Cuaderno'
import { Lienzo } from './piezas/Lienzos'
import { QS } from './piezas/Historias'
import { Avatar, Destacada, NOMBRES_DESTACADAS, Portada, IDS_PORTADAS } from './piezas/Perfil'
import { AD_A, AD_A_DURACION, AD_B, AD_B_DURACION } from './piezas/Anuncios'

const reels = [
  ['R01', R01, R01_DURACION],
  ['R03', R03, R03_DURACION],
  ['R04', R04, R04_DURACION],
  ['R06', R06, R06_DURACION],
  ['R09', R09, R09_DURACION],
  ['R12', R12, R12_DURACION],
] as const

const carruseles = [
  ['C02', C02, 6],
  ['C05', C05, 9],
  ['C08', C08, 6],
  ['C11', C11, 5],
  ['P01', P01, 6],
  ['CR1', CR1, 6],
  ['CR2', CR2, 5],
  ['CR3', CR3, 6],
] as const

export function Root() {
  return (
    <>
      {reels.map(([id, comp, dur]) => (
        <Composition key={id} id={id} component={comp} durationInFrames={dur} fps={FPS} {...REEL} />
      ))}
      {carruseles.map(([id, comp, n]) => (
        <Composition key={id} id={id} component={comp} durationInFrames={n} fps={FPS} {...POST} />
      ))}
      {/* Perfil: foto, destacadas y portadas de reels */}
      <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={FPS} width={1080} height={1080} />
      <Composition id="Lienzo-reel" component={Lienzo} durationInFrames={2} fps={FPS} {...REEL} />
      <Composition id="Lienzo-post" component={Lienzo} durationInFrames={2} fps={FPS} {...POST} />
      <Composition id="Destacadas" component={Destacada} durationInFrames={NOMBRES_DESTACADAS.length} fps={FPS} {...REEL} />
      <Composition id="Portadas" component={Portada} durationInFrames={IDS_PORTADAS.length} fps={FPS} {...REEL} />
      <Composition id="QS" component={QS} durationInFrames={5} fps={FPS} {...REEL} />
      {/* Anuncios: vertical para reels e historias, 4:5 para el feed */}
      <Composition id="AD-A" component={AD_A} durationInFrames={AD_A_DURACION} fps={FPS} {...REEL} />
      <Composition id="AD-A-feed" component={AD_A} durationInFrames={AD_A_DURACION} fps={FPS} {...POST} />
      <Composition id="AD-B" component={AD_B} durationInFrames={AD_B_DURACION} fps={FPS} {...REEL} />
      <Composition id="AD-B-feed" component={AD_B} durationInFrames={AD_B_DURACION} fps={FPS} {...POST} />
    </>
  )
}
