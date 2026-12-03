// El servidor corre en UTC: todas las fechas se muestran en hora argentina.
const TZ = 'America/Argentina/Buenos_Aires'

export const fechaHora = (f: string | Date) =>
  new Date(f).toLocaleString('es-AR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

export const fechaCorta = (f: string | Date) =>
  new Date(f).toLocaleString('es-AR', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' })

export const soloFecha = (f: string | Date) => new Date(f).toLocaleDateString('es-AR', { timeZone: TZ })

export const diaClave = (f: string | Date) =>
  new Date(f).toLocaleDateString('es-AR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' })

// "2026-12-10" + "18:30" en hora argentina → ISO en UTC.
export const desdeFormulario = (dia: string, hora: string) => new Date(`${dia}T${hora}:00-03:00`).toISOString()

export const soloHora = (f: string | Date) =>
  new Date(f).toLocaleTimeString('es-AR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }) + ' h'
