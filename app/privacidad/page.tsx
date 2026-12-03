import Link from 'next/link'
import { MARCA, dato } from '@/lib/marca'

export const metadata = { title: `Política de privacidad | ${MARCA.nombre}` }

export default function Privacidad() {
  return (
    <main>
      <article className="legal">
        <h1>Política de privacidad</h1>
        <p className="nota">Última actualización: 3 de diciembre de 2026.</p>

        <p>
          El responsable de los datos es {dato(MARCA.titular)}, CUIT {dato(MARCA.cuit)}, con domicilio en {dato(MARCA.domicilio)}. Los datos se tratan según la
          Ley 25.326 de Protección de los Datos Personales.
        </p>

        <h2>Qué datos guardamos</h2>
        <ul>
          <li><b>De la cuenta:</b> mail, nombre y, si los cargás, WhatsApp, fecha de examen y el mail de un familiar.</li>
          <li><b>Del estudio:</b> respuestas del diagnóstico, unidades terminadas, ejercicios practicados, trabajos que subís, correcciones (escritas o en audio), errores anotados, respuestas a la pregunta semanal y clases reservadas.</li>
          <li><b>De las compras:</b> qué compraste, el monto y el estado del pago. Los datos de tu tarjeta o cuenta los maneja Mercado Pago: nosotros no los vemos ni los guardamos.</li>
          <li><b>De uso:</b> la última vez que entraste, para que tu profe sepa si necesitás un empujón.</li>
        </ul>

        <h2>Para qué los usamos</h2>
        <ul>
          <li>Darte acceso al material y a las clases que compraste.</li>
          <li>Que tu profe corrija tus trabajos y siga tu avance.</li>
          <li>Mandarte mails sobre tus compras, correcciones y clases, el plan de la semana y la pregunta de los viernes.</li>
          <li>Si cargaste el mail de un familiar, mandarle una vez por mes un resumen de tu avance. Lo podés borrar cuando quieras desde tu panel.</li>
          <li>Mejorar el material con estadísticas generales que no identifican a nadie.</li>
        </ul>
        <p>No vendemos ni compartimos tus datos con fines publicitarios.</p>

        <h2>Con quién se comparten</h2>
        <p>
          Solo con los servicios que hacen funcionar el sitio: Supabase (base de datos y archivos), Vercel (alojamiento), Mercado Pago (pagos) y
          Resend (envío de mails). Las profesoras de {MARCA.nombre} ven los datos de estudio de sus alumnos.
        </p>

        <h2>Menores de edad</h2>
        <p>
          Muchos de nuestros alumnos son menores. Pedimos lo mínimo necesario para darles el servicio, y el uso debe contar con la autorización
          de su madre, padre o tutor, que puede pedirnos en cualquier momento ver, corregir o borrar los datos.
        </p>

        <h2>Tus derechos</h2>
        <p>
          Podés pedirnos acceso a tus datos, corregirlos o borrarlos escribiendo a {dato(MARCA.email)}. Respondemos dentro de los plazos de la Ley 25.326.
          La Agencia de Acceso a la Información Pública, en su carácter de órgano de control de la Ley 25.326, tiene la atribución de atender las
          denuncias y reclamos que se interpongan con relación al incumplimiento de las normas sobre protección de datos personales.
        </p>

        <h2>Cookies</h2>
        <p>Usamos solo las cookies necesarias para mantener tu sesión iniciada. No usamos cookies de publicidad.</p>

        <h2>Cuánto tiempo los guardamos</h2>
        <p>Mientras tengas la cuenta. Si nos pedís darla de baja, borramos tus datos, salvo los de compras que la ley obliga a conservar.</p>

        <p>Ver también los <Link href="/terminos">términos y condiciones</Link>.</p>
      </article>
    </main>
  )
}
