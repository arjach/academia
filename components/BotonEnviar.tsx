'use client'
import { useFormStatus } from 'react-dom'

// Botón de formulario que muestra que está trabajando mientras corre la acción del servidor.
export default function BotonEnviar({ children, enviando, className = 'btn' }: { children: React.ReactNode; enviando: string; className?: string }) {
  const { pending } = useFormStatus()
  return (
    <button className={className} disabled={pending} aria-busy={pending}>
      {pending ? enviando : children}
    </button>
  )
}
