import { useRef, type ReactNode } from 'react'
import { gsap, MQ, useGSAP } from '@/lib/gsap'

type Props = { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'li' | 'section' }

// Entrada curta ao rolar: um bloco por vez, nunca item a item em listas longas.
// Com movimento reduzido nada é escondido: o conteúdo já nasce visível e parado.
export function Reveal({ children, className, delay = 0, as: Tag = 'div' }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MQ.motion, () => {
      gsap.from(ref.current, {
        autoAlpha: 0,
        y: 18,
        duration: 0.55,
        ease: 'power3.out',
        delay: Math.min(delay, 2) * 0.08,
        scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
      })
    })
  })

  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  )
}
