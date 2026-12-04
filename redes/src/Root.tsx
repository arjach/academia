import { Composition } from 'remotion'
import { FPS, POST, REEL } from './marca'
import { R01, R01_DURACION } from './piezas/R01'
import { R03, R03_DURACION } from './piezas/R03'
import { R04, R04_DURACION } from './piezas/R04'
import { R06, R06_DURACION } from './piezas/R06'
import { R09, R09_DURACION } from './piezas/R09'
import { R12, R12_DURACION } from './piezas/R12'
import { C02, C05, C08, C11 } from './piezas/Carruseles'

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
    </>
  )
}
