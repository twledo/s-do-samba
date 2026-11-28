import { useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { gsap, MQ, SplitText, useGSAP } from '@/lib/gsap'

type Props = {
  track: string
  kicker: string
  title: ReactNode
  tone?: 'lime' | 'teal'
  className?: string
  id?: string
}

// Cada seção é uma "faixa" do setlist do show: o número entra, o fio estica
// e o título sobe palavra por palavra.
export function SectionHeading({ track, kicker, title, tone = 'lime', className, id }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const h2 = root.current!.querySelector('h2')!
        // aria "auto": o h2 recebe aria-label com o texto inteiro e as palavras
        // ficam aria-hidden, então o leitor de tela lê o título normalmente.
        const split = SplitText.create(h2, { type: 'words', aria: 'auto' })
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
        })
        tl.from('[data-kicker]', { autoAlpha: 0, x: -12, duration: 0.45 })
          .from('[data-kicker-line]', { scaleX: 0, transformOrigin: '0% 50%', duration: 0.5 }, '<0.1')
          .from(split.words, { autoAlpha: 0, yPercent: 70, rotate: 4, duration: 0.6, stagger: 0.05 }, '<0.05')
        return () => split.revert()
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className={cn('max-w-3xl', className)}>
      <p data-kicker className={cn('kicker', tone === 'teal' && 'text-teal')}>
        <span className="font-display text-base tracking-normal">{track}</span>
        <span data-kicker-line className="h-px w-8 bg-current" aria-hidden="true" />
        {kicker}
      </p>
      <h2 id={id} className="display-md mt-4 text-balance">{title}</h2>
    </div>
  )
}
