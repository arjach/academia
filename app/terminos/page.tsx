import Link from 'next/link'
import { MARCA, dato } from '@/lib/marca'

export const metadata = { title: `Términos y condiciones | ${MARCA.nombre}` }

const ACTUALIZADO = '3 de diciembre de 2026'

export default function Terminos() {
  return (
    <main>
      <article className="legal">
        <h1>Términos y condiciones</h1>
        <p className="nota">Última actualización: {ACTUALIZADO}.</p>

        <h2>1. Quiénes somos</h2>
        <p>
          {MARCA.nombre} es un servicio de preparación online en matemática y física para el ingreso a la universidad. El titular es{' '}
          {dato(MARCA.titular)}, CUIT {dato(MARCA.cuit)}, con domicilio en {dato(MARCA.domicilio)}. Contacto: {dato(MARCA.email)}.
        </p>

        <h2>2. Qué ofrecemos</h2>
        <ul>
          <li><b>Diagnóstico gratis:</b> un test online con resultado por unidad y plan de estudio sugerido.</li>
          <li><b>Packs por unidad y trabajos prácticos:</b> acceso al material escrito (teoría, ejercicios resueltos y ejercicios para practicar).</li>
          <li><b>Correcciones:</b> una profesora corrige el trabajo que el alumno sube y le devuelve una devolución escrita o por audio.</li>
          <li><b>Clases individuales:</b> una clase por videollamada en el día y horario que el alumno reserva.</li>
          <li><b>Programa completo:</b> el conjunto anterior durante el período indicado en la tienda.</li>
        </ul>
        <p>El material y las correcciones ayudan a preparar el examen, pero no garantizan su aprobación, que depende del estudio de cada alumno y de cada institución.</p>

        <h2>3. Cuenta</h2>
        <p>
          Para comprar y usar el material se ingresa con un enlace que llega por mail. La cuenta es personal: el acceso al material no se puede
          compartir ni revender. Los menores de 18 años usan el servicio con la autorización de su madre, padre o tutor.
        </p>

        <h2>4. Precios y pagos</h2>
        <p>
          Los precios se muestran en pesos argentinos con impuestos incluidos. Algunos productos tienen un precio de referencia en dólares y se
          cobran en pesos con la cotización del día; el monto final es el que figura al momento de pagar. Los pagos se hacen con Mercado Pago. El
          acceso se habilita cuando Mercado Pago acredita el pago. Lo que el alumno ya pagó en packs o correcciones se descuenta del programa
          completo, hasta la mitad de su precio.
        </p>

        <h2>5. Derecho de arrepentimiento</h2>
        <p>
          Podés revocar la compra dentro de los diez (10) días corridos desde que la hiciste, sin dar motivos y sin costo, según el artículo 34
          de la Ley 24.240 de Defensa del Consumidor y el artículo 1110 del Código Civil y Comercial. Para hacerlo, usá el{' '}
          <Link href="/arrepentimiento">botón de arrepentimiento</Link>: no hace falta tener cuenta ni iniciar sesión. Dentro de las 24 horas te
          informamos el código de tu solicitud y te devolvemos el dinero por el mismo medio de pago.
        </p>
        <p>
          Según la Disposición 954/2025 de la Subsecretaría de Defensa del Consumidor y Lealtad Comercial, el derecho de arrepentimiento no se
          aplica cuando el producto o servicio ya fue efectivamente utilizado, por ejemplo una corrección ya entregada o una clase individual ya dada.
        </p>

        <h2>6. Clases individuales y correcciones</h2>
        <p>
          Una clase reservada se puede cancelar hasta 24 horas antes desde el panel, y el crédito queda disponible para otro turno. Si la
          profesora tiene que cancelar, se reprograma o se devuelve el crédito. Las correcciones se entregan en el panel del alumno,
          normalmente dentro de los 3 días hábiles.
        </p>

        <h2>7. Propiedad intelectual</h2>
        <p>
          El material, los ejercicios, el diagnóstico y el diseño del sitio pertenecen a {MARCA.nombre}. Se pueden usar para estudio personal.
          No se pueden copiar, publicar ni distribuir sin autorización.
        </p>

        <h2>8. Cambios</h2>
        <p>Podemos actualizar estos términos. Los cambios rigen desde su publicación en esta página y no afectan compras ya hechas.</p>

        <h2>9. Consultas y reclamos</h2>
        <p>
          Escribinos a {dato(MARCA.email)}. Si no resolvemos tu reclamo, podés acudir a la autoridad de defensa del consumidor de tu jurisdicción.
          Estos términos se rigen por las leyes de la República Argentina.
        </p>
        <p>Ver también la <Link href="/privacidad">política de privacidad</Link>.</p>
      </article>
    </main>
  )
}
