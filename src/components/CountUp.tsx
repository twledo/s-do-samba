import { useRef } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'

type Props = { value: string }

// "2h30" conta em minutos (0h00 → 2h30); números inteiros contam de 0.
// Qualquer outro texto (ex.: "NF") fica parado.
function parse(value: string): { to: number; format: (n: number) => string } | null {
  const hm = /^(\d+)h(\d{2})$/.exec(value)
  if (hm) {
    return {
      to: Number(hm[1]) * 60 + Number(hm[2]),
      format: (n) => `${Math.floor(n / 60)}h${String(Math.round(n) % 60).padStart(2, '0')}`,
    }
  }
  if (/^\d+$/.test(value)) return { to: Number(value), format: (n) => String(Math.round(n)) }
  return null
}

/**
 * Número que conta ao entrar na tela. O valor final fica escondido no mesmo
 * lugar para reservar a largura (nada pula) e é o que o leitor de tela lê.
 */
export function CountUp({ value }: Props) {
  const root = useRef<HTMLSpanElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const spec = parse(value)

  useGSAP(
    () => {
      if (!spec) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const el = counter.current!
        const obj = { n: 0 }
        el.textContent = spec.format(0)
        gsap.to(obj, {
          n: spec.to,
          duration: spec.to > 200 ? 1.6 : 1.2,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = spec.format(obj.n)
          },
          scrollTrigger: { trigger: root.current, start: 'top 90%', once: true },
        })
        return () => {
          el.textContent = value
        }
      })
    },
    { dependencies: [value] },
  )

  if (!spec) return <>{value}</>

  return (
    <span ref={root} className="inline-grid tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">{value}</span>
      <span ref={counter} aria-hidden="true" className="col-start-1 row-start-1">{value}</span>
    </span>
  )
}
