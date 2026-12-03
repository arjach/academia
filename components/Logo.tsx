import Link from 'next/link'
import { MARCA } from '@/lib/marca'

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#2F5D3A" />
      <path d="M14 51 L50 51" stroke="#FFF7EC" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M12 48 Q31 2 52 47" fill="none" stroke="#FFF7EC" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="31.5" cy="25" r="5.5" fill="#F2B544" />
    </svg>
  )
}

export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label={`${MARCA.nombre}, inicio`}>
      <LogoMark />
      <span>{MARCA.nombre}</span>
    </Link>
  )
}
