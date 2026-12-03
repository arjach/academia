'use client'
import { Intervalos, CuadradoBinomio, Cuadratica, Lineal, ExpLog, CirculoTrig, Pitagoras, SumaVectores, Transformaciones } from './matematica'
import { Componentes, Mruv, PlanoInclinado, EnergiaSkate, Presion, Mezcla, Circuito, Onda, Lente, TiroOblicuo } from './fisica'

// Un interactivo por unidad. En el markdown se inserta con un bloque:
// ```interactivo
// M6
// ```
export const INTERACTIVOS: Record<string, () => React.ReactElement> = {
  M1: Intervalos,
  M2: CuadradoBinomio,
  M3: Cuadratica,
  M4: Lineal,
  M5: ExpLog,
  M6: CirculoTrig,
  M7: Pitagoras,
  M8: () => <SumaVectores />,
  F1: Componentes,
  F2: Mruv,
  F3: PlanoInclinado,
  F4: EnergiaSkate,
  F5: Presion,
  F6: Mezcla,
  F7: Circuito,
  F8: Onda,
  // Segundos dibujos de las unidades más largas
  M4B: Transformaciones,
  F2B: () => <TiroOblicuo />,
  F8B: Lente,
}

export default function Interactivo({ id }: { id: string }) {
  const Comp = INTERACTIVOS[id.trim().toUpperCase()]
  return Comp ? <Comp /> : null
}
