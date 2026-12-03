// Precios fijados en dólares y cobrados en pesos con la cotización del día (dolarapi.com).
// DOLAR_TIPO: oficial | blue | tarjeta | mep (por defecto, oficial). Si la API falla, se usa precio_ars.
export async function cotizacion(): Promise<number | null> {
  try {
    const r = await fetch(`https://dolarapi.com/v1/dolares/${process.env.DOLAR_TIPO ?? 'oficial'}`, { next: { revalidate: 3600 } })
    if (!r.ok) return null
    const v = Number((await r.json()).venta)
    return v > 0 ? v : null
  } catch {
    return null
  }
}

// Redondea para arriba a múltiplos de $100.
export function aPesos(p: { precio_usd: number | null; precio_ars: number }, cot: number | null) {
  return p.precio_usd && cot ? Math.ceil((p.precio_usd * cot) / 100) * 100 : p.precio_ars
}
