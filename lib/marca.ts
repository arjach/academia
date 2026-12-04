// Datos de marca y legales en un solo lugar.
export const MARCA = {
  nombre: 'Academia Parábola',
  bajada: 'Matemática y física para el ingreso a la UNS y la UTN',
  frase: 'Llegá al punto más alto',
  whatsapp: '5492916426370', // sin + ni espacios. Vacío = no se muestra el botón.
  // Datos del titular que factura. Se muestran en Términos, Privacidad y el pie.
  // Mientras estén vacíos, las páginas legales muestran "dato a completar".
  titular: 'Juan Pablo Aranda', // nombre y apellido o razón social
  cuit: '20-40941631-5',
  domicilio: 'Washington 990, Bahía Blanca', // domicilio comercial (donde se dan las clases presenciales)
  email: 'academiaparabola@gmail.com', // mail de contacto
  ciudad: 'Bahía Blanca, provincia de Buenos Aires',
}

export const dato = (v: string) => v || 'dato a completar'

// Link de WhatsApp de la academia con un mensaje ya escrito.
export const linkWhatsapp = (mensaje = 'Hola, quiero consultar por Academia Parábola.') =>
  MARCA.whatsapp ? `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(mensaje)}` : ''
