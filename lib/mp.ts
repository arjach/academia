import crypto from 'crypto'

const API = 'https://api.mercadopago.com'
const auth = () => ({ Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' })

export async function crearPreferencia(p: { compraId: string; titulo: string; monto: number; email?: string }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL
  const res = await fetch(`${API}/checkout/preferences`, {
    method: 'POST',
    headers: auth(),
    body: JSON.stringify({
      items: [{ title: p.titulo, quantity: 1, unit_price: p.monto, currency_id: 'ARS' }],
      payer: p.email ? { email: p.email } : undefined,
      external_reference: p.compraId,
      notification_url: `${site}/api/webhooks/mp`,
      back_urls: { success: `${site}/panel?pago=ok`, pending: `${site}/panel?pago=pendiente`, failure: `${site}/tienda?pago=error` },
      auto_return: 'approved',
    }),
  })
  if (!res.ok) throw new Error('Mercado Pago: ' + (await res.text()))
  return (await res.json()) as { id: string; init_point: string }
}

export async function obtenerPago(id: string) {
  const res = await fetch(`${API}/v1/payments/${id}`, { headers: auth() })
  if (!res.ok) throw new Error('No se pudo leer el pago ' + id)
  return (await res.json()) as { id: number; status: string; external_reference: string; transaction_amount: number }
}

// Valida el header x-signature que manda Mercado Pago (HMAC-SHA256).
export function firmaValida(xSignature: string | null, xRequestId: string | null, dataId: string) {
  const secret = process.env.MP_WEBHOOK_SECRET
  if (!secret || !xSignature) return false
  const partes = Object.fromEntries(xSignature.split(',').map((p) => p.trim().split('=') as [string, string]))
  const manifest = `id:${dataId.toLowerCase()};request-id:${xRequestId ?? ''};ts:${partes.ts};`
  const hmac = crypto.createHmac('sha256', secret).update(manifest).digest('hex')
  const v1 = partes.v1 ?? ''
  return v1.length === hmac.length && crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(v1))
}
