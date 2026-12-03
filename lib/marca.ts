// Datos de marca y legales en un solo lugar.
export const MARCA = {
  nombre: 'Academia Parábola',
  bajada: 'Matemática y física para el ingreso a la UNS y la UTN',
  frase: 'Llegá al punto más alto',
  whatsapp: '', // ej.: '5492915551234' (sin + ni espacios). Vacío = no se muestra el botón.
  // Datos del titular que factura. Se muestran en Términos, Privacidad y el pie.
  // Mientras estén vacíos, las páginas legales muestran "dato a completar".
  titular: '', // nombre y apellido o razón social
  cuit: '',
  domicilio: '', // domicilio fiscal o comercial
  email: '', // mail de contacto, ej.: 'hola@academiaparabola.com.ar'
  ciudad: 'Bahía Blanca, provincia de Buenos Aires',
}

export const dato = (v: string) => v || 'dato a completar'
