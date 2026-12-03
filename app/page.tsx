import Link from 'next/link'

export default function Home() {
  return (
    <main>
      <h1>Preparate para el ingreso a la UNS y la UTN</h1>
      <p>Matemática y física con profesoras de verdad: material completo, corrección personalizada y clases grupales en vivo.</p>
      <div className="card destacado">
        <h2>Empezá gratis: test diagnóstico</h2>
        <p>En 20 minutos sabés qué unidades tenés firmes y cuáles repasar. Sin registrarte.</p>
        <Link className="btn" href="/diagnostico">Hacer el diagnóstico</Link>
      </div>
      <div className="grid">
        <div className="card"><h3>Packs por unidad</h3><p>Comprá solo lo que te falta: teoría, resueltos paso a paso y práctica con respuestas.</p></div>
        <div className="card"><h3>Corrección de simulacros</h3><p>Subís tu simulacro y una profe te devuelve dónde fallaste y qué repasar.</p></div>
        <div className="card"><h3>Programa de 10 semanas</h3><p>Todo incluido. Lo que ya pagaste en packs se descuenta.</p></div>
      </div>
      <p><Link href="/tienda">Ver precios</Link></p>
    </main>
  )
}
