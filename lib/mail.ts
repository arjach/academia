import { MARCA } from './marca'
// Envío de mails con Resend (resend.com). Si no hay RESEND_API_KEY, no hace nada.
export async function enviarMail(para: string | null | undefined, asunto: string, html: string) {
  const key = process.env.RESEND_API_KEY
  if (!key || !para) return
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM ?? `${MARCA.nombre} <onboarding@resend.dev>`,
        to: para, subject: asunto, html,
        ...(process.env.MAIL_REPLY_TO ? { reply_to: process.env.MAIL_REPLY_TO } : {}),
      }),
    })
  } catch (e) {
    console.error('No se pudo enviar el mail', e)
  }
}

export const link = (ruta: string, texto: string) =>
  `<p><a href="${process.env.NEXT_PUBLIC_SITE_URL}${ruta}" style="background:#2f7de1;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${texto}</a></p>`
