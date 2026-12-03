import JuegosTarjetas from '@/components/JuegosTarjetas'
import { MARCA } from '@/lib/marca'

export const metadata = { title: `Juegos para el ingreso | ${MARCA.nombre}`, description: 'Juegos cortos de matemática y física para practicar el ingreso a la UNS y la UTN. Gratis y sin registrarte.' }

export default function Juegos() {
  return (
    <main>
      <h1>Juegos para el ingreso</h1>
      <p className="lead">Partidas de uno o dos minutos para practicar sin darte cuenta. Son gratis y no hace falta registrarse.</p>
      <JuegosTarjetas />
      <p className="nota" style={{ marginTop: 24 }}>Tus récords quedan guardados en este navegador.</p>
    </main>
  )
}
