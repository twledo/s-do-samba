import { useRef } from 'react'
import { songs, styles } from '@/data'
import { Badge } from '@/components/ui/badge'
import { gsap, MQ, STAGE_QUERY, useGSAP } from '@/lib/gsap'
import { useMediaQuery } from '@/lib/use-media-query'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

const num = (i: number) => String(i + 1).padStart(2, '0')

function Heading() {
  return <SectionHeading id="repertorio-title" track="02" kicker="Repertório" title="Do samba de raiz ao pagode de hoje" />
}

function EqBars({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={className}>
      {[0, 1, 2, 3].map((b) => (
        <span key={b} className="eq-bar block h-full w-[3px] rounded-full bg-lime" />
      ))}
    </span>
  )
}

/**
 * Celular (e qualquer tela com movimento reduzido): lista normal, sem travar a
 * rolagem. Com movimento, vira um player: a faixa que cruza o meio da tela
 * "toca" (acende, entra o equalizador e a barra de tempo enche com a rolagem).
 */
function Tracklist() {
  const ref = useRef<HTMLOListElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const list = ref.current!
        list.classList.add('tracklist-live')
        gsap.utils.toArray<HTMLElement>('.track-row', list).forEach((row) => {
          gsap.fromTo(
            row.querySelector('[data-progress]'),
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top 58%',
                end: 'bottom 58%',
                scrub: 0.3,
                toggleClass: { targets: row, className: 'is-playing' },
              },
            },
          )
        })
        return () => list.classList.remove('tracklist-live')
      })
    },
    { scope: ref },
  )

  return (
    <ol ref={ref} className="mt-12 divide-y divide-border border-y border-border">
      {styles.map((s, i) => (
        <li
          key={s.title}
          className="track-row relative grid grid-cols-[2.25rem_1fr] gap-x-3 gap-y-1.5 py-6 md:grid-cols-[4rem_1fr_18rem] md:items-baseline md:gap-6"
        >
          <span className="relative font-display text-lg leading-9 text-lime md:leading-normal">
            <span className="track-num">{num(i)}</span>
            <EqBars className="track-eq absolute left-0 top-2.5 flex h-4 items-end gap-[3px]" />
          </span>
          <h3 className="track-title font-display text-3xl font-semibold uppercase md:text-5xl">{s.title}</h3>
          <p className="col-start-2 text-soft md:col-start-auto">{s.text}</p>
          <span data-progress aria-hidden="true" className="track-progress absolute inset-x-0 -bottom-px h-0.5 bg-lime" />
        </li>
      ))}
    </ol>
  )
}

/**
 * Desktop: a seção trava e os quatro estilos passam como faixas de um disco,
 * um grande por vez. O vinil gira com a rolagem e a agulha marca a faixa.
 */
function Stage() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>('[data-stage-item]')
      const labels = gsap.utils.toArray<HTMLElement>('[data-disc-num]')
      const ticks = gsap.utils.toArray<HTMLElement>('[data-tick]')
      const n = items.length
      let active = -1
      const setActive = (i: number) => {
        if (i === active) return
        active = i
        ticks.forEach((t, k) => {
          t.classList.toggle('is-done', k < i)
          t.classList.toggle('is-current', k === i)
        })
      }

      // só opacidade (nunca visibility): as quatro faixas continuam legíveis
      // para leitor de tela mesmo quando não estão em destaque
      gsap.set(items.slice(1), { opacity: 0, yPercent: 40 })
      gsap.set(labels.slice(1), { opacity: 0 })
      setActive(0)

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: root.current,
          pin: true,
          start: 'top top+=80',
          end: () => `+=${window.innerHeight * 0.75 * (n - 1)}`,
          scrub: 0.6,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          snap: { snapTo: 'labels', duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power1.inOut' },
          onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
        },
      })

      tl.addLabel('faixa-1', 0)
        .to('[data-disc]', { rotate: 360 * (n - 1), ease: 'none', duration: n - 1 }, 0)
        .to('[data-stage-fill]', { scaleX: 1, ease: 'none', duration: n - 1 }, 0)
        .fromTo('[data-arm]', { rotate: 0 }, { rotate: 14, ease: 'none', duration: n - 1 }, 0)

      for (let i = 1; i < n; i++) {
        const at = i - 0.6
        tl.to(items[i - 1], { opacity: 0, yPercent: -40, duration: 0.45 }, at)
          .fromTo(items[i], { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.45 }, at + 0.1)
          .to(labels[i - 1], { opacity: 0, duration: 0.2 }, at + 0.15)
          .to(labels[i], { opacity: 1, duration: 0.2 }, at + 0.3)
          .addLabel(`faixa-${i + 1}`, i)
      }
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <Heading />
      <div className="mt-10 grid h-[min(28rem,calc(100svh-18rem))] grid-cols-12 items-center gap-10">
        {/* vinil */}
        <div aria-hidden="true" className="relative col-span-5 flex h-full items-center justify-center">
          <div className="relative aspect-square h-full max-h-[24rem]">
            <div data-disc className="vinyl absolute inset-0 rounded-full">
              <div className="absolute inset-[31%] grid place-items-center rounded-full bg-lime text-ink">
                <span className="absolute top-[18%] text-[0.6rem] font-bold uppercase tracking-[0.3em]">Lado A</span>
                {styles.map((s, i) => (
                  <span key={s.title} data-disc-num className="absolute font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-none">
                    {num(i)}
                  </span>
                ))}
                <span className="absolute bottom-[18%] text-[0.6rem] font-bold uppercase tracking-[0.3em]">S do Samba</span>
                <span className="absolute size-2 rounded-full bg-ink" />
              </div>
            </div>
            <div className="vinyl-shine pointer-events-none absolute inset-0 rounded-full" />
            {/* braço da agulha */}
            <div data-arm className="absolute -right-3 -top-4 h-[62%] w-3 origin-[50%_8%]">
              <span className="absolute left-1/2 top-0 size-7 -translate-x-1/2 rounded-full border-4 border-soft/40 bg-ink" />
              <span className="absolute left-1/2 top-3 h-full w-1 -translate-x-1/2 rotate-[18deg] origin-top rounded-full bg-soft/50" />
            </div>
          </div>
        </div>

        {/* faixas */}
        <div className="col-span-7 flex h-full flex-col">
          <ol className="relative flex-1">
            {styles.map((s, i) => (
              <li key={s.title} data-stage-item className="absolute inset-0 flex flex-col justify-center">
                <p className="kicker text-soft">
                  <span className="font-display text-base tracking-normal text-lime">Faixa {num(i)}</span>
                  <span className="h-px w-8 bg-current" aria-hidden="true" />
                  {' '}de {num(styles.length - 1)}
                </p>
                <h3 className="mt-4 font-display text-[clamp(3.5rem,6.5vw,6.25rem)] font-bold uppercase leading-[0.9]">
                  {s.title}
                </h3>
                <p className="mt-5 max-w-md text-xl text-soft">{s.text}</p>
              </li>
            ))}
          </ol>

          <div aria-hidden="true" className="pb-2">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-subtle">
              <EqBars className="stage-eq flex h-3.5 items-end gap-[3px]" />
              Tocando agora
            </div>
            <div className="relative mt-3 h-0.5 bg-border">
              <span data-stage-fill className="track-progress absolute inset-0 bg-lime" />
            </div>
            <ul className="mt-3 grid grid-cols-4 gap-3 text-sm">
              {styles.map((s, i) => (
                <li key={s.title} data-tick className="stage-tick truncate">
                  <span className="font-display">{num(i)}</span> {s.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Repertoire() {
  const stage = useMediaQuery(STAGE_QUERY)

  return (
    <section id="repertorio" aria-labelledby="repertorio-title" className="bg-ink2 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {stage ? (
          <Stage />
        ) : (
          <>
            <Heading />
            <Tracklist />
          </>
        )}

        <div className="mt-14 grid gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <p className="text-xl leading-snug text-paper">
              Releituras que agradam todas as idades, com um roteiro que muda conforme o clima de cada evento.
            </p>
          </Reveal>
          <Reveal delay={1} className="md:col-span-8">
            <h3 className="kicker">Não podem faltar</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {songs.map((s) => (
                <li key={s}><Badge variant="song">{s}</Badge></li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
