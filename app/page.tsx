import Link from 'next/link'
import HeroParabola from '@/components/HeroParabola'
import Interactivo from '@/components/interactivos'
import JuegosTarjetas from '@/components/JuegosTarjetas'
import Profes from '@/components/Profes'
import { profesPublicas } from '@/lib/profes'
import { proximaClaseAbierta } from '@/lib/clases-abiertas'
import { gruposActivos } from '@/lib/grupos-estudio'
import { fechaHora } from '@/lib/fecha'
import { MARCA } from '@/lib/marca'

const FAQ = [
  ['¿Para qué ingreso sirve?', 'Para cualquier ingreso o curso de nivelación que tome la matemática y la física de la secundaria: números, álgebra, ecuaciones, funciones, logaritmos, trigonometría y geometría, y en física cinemática, dinámica, energía, hidrostática, calor, electricidad y óptica. Si rendís en la UNS o en la UTN Bahía Blanca, ya tenemos cargados sus temarios y tu plan marca qué entra en tu examen. Si es otra universidad, mandanos el cuadernillo y te decimos qué estudiar. Si tu carrera no tiene física, usás solo matemática.'],
  ['¿Las clases son en vivo?', 'Las dos cosas. El material, los ejercicios y las correcciones son a tu ritmo. En el programa completo hay una clase grupal en vivo por semana, que queda grabada. Y si querés atención solo para vos, podés reservar clases individuales de una hora con una profe, en el día y horario que te quede cómodo.'],
  ['¿Quién corrige?', 'Patricia y Romina Pérez, las profesoras de la academia. No es una corrección automática: leen tu resolución y te dicen qué hacer distinto.'],
  ['¿Y si ya compré packs y después quiero el programa?', 'Todo lo que pagaste se descuenta del programa completo. Nada se pierde.'],
  ['¿Puedo preguntar cuando me trabo?', 'Sí. Le sacás una foto al ejercicio y una profe te responde por escrito o por audio en menos de 24 horas. La primera consulta es de regalo; después hay packs de 5, y el programa completo incluye 10 por semana.'],
  ['¿Hay descuento si nos anotamos varios?', 'Sí: 15 % para grupos de 3 a 5 amigos y 25 % desde 6. Para colegios armamos convenios a medida. Pedí tu código en la página de grupos.'],
  ['¿Cuándo empiezo?', 'Cuando quieras. El programa completo empieza el día que comprás y dura 10 semanas; los packs y las correcciones también se usan desde el primer día. Tu plan se arma con las semanas que te faltan para el examen, así que si rendís antes, se ajusta. Si no sabés la fecha de tu examen, escribinos y te ayudamos a buscarla.'],
  ['¿Cómo pago?', 'Con Mercado Pago: tarjeta, débito, dinero en cuenta o efectivo. El acceso se habilita apenas se acredita el pago.'],
  ['¿Tengo que estar en Bahía Blanca?', 'No, es todo online. Solo necesitás celular o computadora.'],
]

export const revalidate = 300

export default async function Home() {
  const [profes, clase, grupos] = await Promise.all([profesPublicas(), proximaClaseAbierta(), gruposActivos()])
  const hayGrupos = grupos.some((g) => g.cupo > g.inscriptos)
  return (
    <>
      <section className="hero cuadricula">
        <div className="hero-in">
          <div>
            <h1>Llegá al ingreso sabiendo qué estudiar</h1>
            <p className="lead">{MARCA.bajada}, con profesoras que corrigen tu trabajo. Empezá por un diagnóstico gratis y estudiá solo lo que te falta.</p>
            <Link className="btn grande" href="/diagnostico">Hacer el diagnóstico gratis</Link>
            <p className="nota">Sin registrarte, en 15 minutos y con el resultado al instante.</p>
          </div>
          <HeroParabola />
        </div>
      </section>

      {clase && (
        <div className="seccion">
          <Link href="/clase-gratis" className="aviso-clase">
            <span className="aviso-etiqueta">Clase abierta gratis</span>
            <strong>{clase.titulo}</strong>
            <span>{fechaHora(clase.inicio)} · por videollamada · anotate</span>
          </Link>
        </div>
      )}

      <div className="seccion prosa">
        <h2>El problema no es estudiar poco</h2>
        <p>
          La mayoría de los que no aprueban el ingreso estudiaron. Repasaron lo que ya sabían, se trabaron con los mismos errores de
          siempre (signos, fracciones, despejes) y nadie les marcó dónde estaba la falla. Mirar videos o pedirle la respuesta a una app
          no lo resuelve: necesitás saber qué te falta y que alguien corrija cómo lo resolvés.
        </p>
      </div>

      <div className="seccion">
        <h2>Cómo funciona</h2>
        <ol className="pasos">
          <li><h3>Hacés el diagnóstico</h3><p>24 preguntas de matemática y física. Ves qué unidades tenés firmes y cuáles no, con la explicación de cada error.</p></li>
          <li><h3>Seguís tu plan</h3><p>Un plan semana a semana hasta tu examen, con material completo de las unidades que te cuestan.</p></li>
          <li><h3>Una profe te corrige</h3><p>Subís tus trabajos prácticos resueltos y te devuelve por escrito dónde fallaste y qué repasar.</p></li>
        </ol>
      </div>

      <div className="seccion">
        <h2>Así se ve el material por dentro</h2>
        <p className="prosa">Antes de las fórmulas, cada unidad tiene dibujos que se mueven para que veas la idea. Probá este: es la parábola que le da nombre a la academia.</p>
        <Interactivo id="M3" />
      </div>

      <div className="seccion">
        <h2>Practicá jugando</h2>
        <p className="prosa">Juegos de uno o dos minutos con temas del ingreso. Gratis y sin registrarte.</p>
        <JuegosTarjetas />
      </div>

      <div className="seccion">
        <h2>Empezá con poco y sumá lo que necesites</h2>
        <p className="prosa">Cada escalón se puede comprar suelto. Si después pasás al programa completo, lo que pagaste se descuenta.</p>
        <ol className="escalera">
          <li><h3>Diagnóstico</h3><span className="valor">Gratis</span><p>Resultado por unidad, explicación de cada error y plan de estudio.</p></li>
          <li><h3>Packs por unidad</h3><span className="valor">Desde un pack</span><p>Teoría clara, ejercicios resueltos paso a paso y práctica con corrección al instante.</p></li>
          <li><h3>Trabajos prácticos, corrección y clases individuales</h3><span className="valor">Cuando lo necesites</span><p>Rendí con tiempo y una profe corrige tu trabajo práctico, o reservá una hora en vivo solo para vos.</p></li>
          <li><h3>Programa completo de 10 semanas</h3><span className="valor">Todo incluido</span><p>Material, corrección semanal, clase grupal en vivo y trabajos prácticos.</p></li>
        </ol>
        <p style={{ marginTop: 16 }}><Link href="/temario">Ver el temario completo</Link> o <Link href="/tienda">ver precios</Link></p>
      </div>

      <div className="seccion curso-banda">
        <div>
          <h2>¿Todavía no sabés si lo necesitás?</h2>
          <p>Anotate al curso gratis: <b>7 días, 7 errores que hacen desaprobar el ingreso</b>. Una lección corta por día en tu mail.</p>
        </div>
        <Link href="/curso-gratis" className="btn grande">Quiero el curso gratis</Link>
      </div>

      <div className="seccion prosa">
        <h2>Quiénes corrigen</h2>
        <p>
          Patricia y Romina Pérez, hermanas y profesoras. Patricia es docente jubilada y las dos siguen dando clases particulares en
          Bahía Blanca, a la manera de siempre: con el cuaderno abierto y el tiempo que haga falta. Son ellas las que leen tus
          trabajos. Cada devolución es personal: qué hiciste bien, dónde está el error y qué ejercicios hacer después.
        </p>
        <Profes profes={profes} />
        <p><Link href="/quienes-somos">Conocé quiénes somos</Link></p>
        {(hayGrupos || clase) && (
          <p>
            ¿Preferís estudiar acompañado?
            {hayGrupos && <> Hay <Link href="/grupos-de-estudio">grupos de estudio de 4 a 6 alumnos</Link> con una profe fija.</>}
            {clase && <> La próxima <Link href="/clase-gratis">clase abierta gratis</Link> es el {fechaHora(clase.inicio)}.</>}
          </p>
        )}
      </div>

      <div className="seccion faq">
        <h2>Preguntas frecuentes</h2>
        {FAQ.map(([p, r]) => (
          <details key={p}><summary>{p}</summary><p>{r}</p></details>
        ))}
      </div>

      <section className="pizarron">
        <div className="pizarron-in">
          <div>
            <h2>¿Cuánto te falta para el ingreso?</h2>
            <p>Averigualo en 15 minutos, gratis.</p>
          </div>
          <Link className="btn grande" href="/diagnostico">Empezar el diagnóstico</Link>
        </div>
      </section>
    </>
  )
}
