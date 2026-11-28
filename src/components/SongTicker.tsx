import { useRef } from 'react'
import { songs } from '@/data'
import { cn } from '@/lib/utils'
import { gsap, MQ, ScrollTrigger, useGSAP } from '@/lib/gsap'

// Faixa gigante entre o Hero e "Quem somos": o setlist passando como letreiro.
// Corre sozinha, acelera e inclina conforme a velocidade da rolagem e troca de
// sentido quando a pessoa rola para cima. É decorativa (as músicas estão no
// Repertório), por isso fica fora da árvore de acessibilidade.

function Row({ big, outline }: { big?: boolean; outline?: boolean }) {
  return (
    <div data-copy className="flex shrink-0 items-center">
      {songs.map((s, i) => (
        <span key={s} className="flex items-center">
          <span
            className={cn(
              'whitespace-nowrap px-4 font-display font-bold uppercase leading-none md:px-6',
              big ? 'text-[clamp(2.75rem,12vw,7.5rem)]' : 'text-[clamp(1.25rem,5vw,2.5rem)]',
              outline && i % 2 === 1 && 'ticker-outline',
            )}
          >
            {s}
          </span>
          <svg viewBox="0 0 24 24" className={cn('shrink-0', big ? 'size-[clamp(1.5rem,5vw,3.5rem)]' : 'size-5 md:size-7')}>
            <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  )
}

export function SongTicker() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, mobile: MQ.mobile }, (ctx) => {
        const { motion, mobile } = ctx.conditions as { motion: boolean; mobile: boolean }
        if (!motion) return

        const tracks = gsap.utils.toArray<HTMLElement>('[data-track]')
        const base = mobile ? 70 : 110 // px/s, parado
        const maxSkew = mobile ? 7 : 11
        const state = tracks.map((el, i) => ({
          el,
          x: 0,
          width: 1,
          sign: i === 0 ? -1 : 1, // as duas fitas correm em sentidos opostos
          set: gsap.quickSetter(el, 'x', 'px') as (v: number) => void,
        }))
        const skewTo = gsap.quickTo(tracks, 'skewX', { duration: 0.5, ease: 'power3.out' })

        const measure = () => state.forEach((s) => (s.width = (s.el.firstElementChild as HTMLElement).offsetWidth || 1))
        measure()

        let dir = 1 // 1 = rolando para baixo
        let boost = 0 // multiplicador extra vindo da velocidade da rolagem
        let target = 0

        const tick = (_t: number, deltaMs: number) => {
          const dt = Math.min(deltaMs, 50) / 1000
          target *= 0.92 // a "pancada" da rolagem vai morrendo
          boost += (target - boost) * 0.12
          const speed = base * (1 + boost) * dir
          for (const s of state) {
            s.x = gsap.utils.wrap(-s.width, 0, s.x + s.sign * speed * dt)
            s.set(s.x)
          }
        }

        const st = ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onRefresh: measure,
          onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
          onUpdate: (self) => {
            const v = self.getVelocity()
            dir = self.direction
            target = Math.max(target, gsap.utils.clamp(0, mobile ? 6 : 8, Math.abs(v) / 350))
            skewTo(gsap.utils.clamp(-maxSkew, maxSkew, v / -260))
          },
          onLeave: () => skewTo(0),
          onLeaveBack: () => skewTo(0),
        })
        // volta a ficar reta quando a rolagem para
        const settle = () => skewTo(0)
        ScrollTrigger.addEventListener('scrollEnd', settle)
        if (st.isActive) gsap.ticker.add(tick)

        return () => {
          gsap.ticker.remove(tick)
          ScrollTrigger.removeEventListener('scrollEnd', settle)
        }
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden="true" className="relative flex flex-col overflow-x-clip py-12 md:py-20">
      {/* fita de trás: menor, em teal, inclinada para o outro lado; cruza a da frente */}
      <div className="-mx-[10vw] rotate-[3deg] border-y border-border bg-ink2 py-2.5 text-teal md:rotate-[2deg] md:py-4">
        <div data-track className="flex w-max will-change-transform">
          <Row />
          <Row />
        </div>
      </div>
      {/* fita da frente: o setlist em letras gigantes */}
      <div className="relative -mx-[10vw] -mt-3 -rotate-[3deg] bg-lime py-3 text-ink shadow-[0_20px_60px_-20px_rgb(0_0_0/0.7)] md:-mt-6 md:-rotate-[2deg] md:py-5">
        <div data-track className="flex w-max will-change-transform">
          <Row big outline />
          <Row big outline />
        </div>
      </div>
    </div>
  )
}
