import { UNIDADES } from '@/lib/unidades'
import type { Semana } from '@/lib/plan'

export default function PlanTabla({ plan }: { plan: Semana[] }) {
  return (
    <table>
      <thead><tr><th>Semana</th><th>Qué estudiar</th></tr></thead>
      <tbody>
        {plan.map((s) => (
          <tr key={s.n}>
            <td>{s.n}</td>
            <td>
              {s.unidades.map((u) => (
                <span key={u.codigo} className={'chip' + (u.foco === 'a fondo' ? ' fuerte' : '')} title={u.foco}>
                  {u.codigo} {UNIDADES[u.codigo]}{u.foco === 'a fondo' ? ' · a fondo' : ''}
                </span>
              ))}
              {s.simulacro && <span className="chip fuerte">Trabajos prácticos completos y repaso de errores</span>}
              {!s.unidades.length && !s.simulacro && '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
