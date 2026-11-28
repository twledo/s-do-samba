import { useRef } from 'react'
import { businessEvents, formacao, partyEvents } from '@/data'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { gsap, MQ, useGSAP } from '@/lib/gsap'
import { CountUp } from './CountUp'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

const stats = [
  ['2h30', 'de show contínuo, com roteiro montado para o seu público'],
  ['500', 'pessoas: até esse porte com som e luz próprios, do bar ao salão'],
  ['NF', 'emitida (MEI) e contrato formal de prestação de serviço'],
] as const

export function Shows() {
  const cards = useRef<HTMLDivElement>(null)

  // Os dois cartões entram como capas de disco tiradas da pilha. No celular,
  // o primeiro gruda no topo e o segundo desliza por cima, empilhando.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, mobile: MQ.mobile }, (ctx) => {
        const { motion, mobile } = ctx.conditions as { motion: boolean; mobile: boolean }
        if (!motion) return
        const [first, second] = gsap.utils.toArray<HTMLElement>('[data-cover]')

        if (mobile) {
          gsap.from(first, {
            y: 60,
            autoAlpha: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: first, start: 'top 90%', once: true },
          })
          gsap
            .timeline({ scrollTrigger: { trigger: second, start: 'top bottom', end: 'top 30%', scrub: 0.4 } })
            .fromTo(second, { rotate: 5, y: 40 }, { rotate: 0, y: 0, ease: 'power2.out' }, 0)
            .to(first, { scale: 0.92, rotate: -2.5, ease: 'none' }, 0.15)
            .to('[data-shade]', { opacity: 0.55, ease: 'none' }, 0.15)
          return
        }

        gsap.from([first, second], {
          y: 90,
          rotate: (i) => (i ? 6 : -5),
          autoAlpha: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: { trigger: cards.current, start: 'top 82%', once: true },
        })
      })
    },
    { scope: cards },
  )

  return (
    <section id="shows" aria-labelledby="shows-title" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
      <SectionHeading id="shows-title" track="03" kicker="Onde tocamos" title="Um show para cada tipo de evento" />

      <div ref={cards} className="mt-12 grid gap-4 md:grid-cols-12">
        <div data-cover className="relative overflow-hidden rounded-[1.75rem] bg-lime p-7 text-ink max-md:sticky max-md:top-20 md:col-span-7 md:p-10">
          <h3 className="font-display text-3xl font-semibold uppercase md:text-4xl">Empresas e marcas</h3>
          <ul className="mt-6 space-y-3 text-lg">
            {businessEvents.map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2.5 size-2 shrink-0 rounded-full bg-ink" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <span data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
        </div>
        <div data-cover className="relative rounded-[1.75rem] border border-border bg-ink p-7 md:col-span-5 md:mt-16 md:p-10">
          <h3 className="font-display text-3xl font-semibold uppercase text-teal md:text-4xl">Festas e celebrações</h3>
          <ul className="mt-6 space-y-3 text-lg text-soft">
            {partyEvents.map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2.5 size-2 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-20 grid gap-8 md:grid-cols-12 md:gap-12">
        <Reveal className="md:col-span-5">
          <p className="kicker">Formação de palco</p>
          <h3 className="display-md mt-4">Harmonia, percussão, sopros e voz</h3>
          <p className="mt-4 text-soft">Toque em cada seção para ver os instrumentos e o que ela entrega no show.</p>
        </Reveal>
        <Reveal delay={1} className="md:col-span-7">
          <Accordion type="single" collapsible defaultValue={formacao[0][0]} className="border-t border-border">
            {formacao.map(([secao, instrumentos, entrega]) => (
              <AccordionItem key={secao} value={secao}>
                <AccordionTrigger className="py-5 font-display text-2xl font-semibold uppercase hover:no-underline data-[state=open]:text-lime [&>svg]:size-5">
                  {secao}
                </AccordionTrigger>
                <AccordionContent className="grid gap-1 text-base sm:grid-cols-2 sm:gap-6">
                  <p className="font-bold text-paper">{instrumentos}</p>
                  <p className="text-soft">{entrega}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>

      <Reveal className="mt-20 rounded-[1.75rem] bg-card p-7 md:p-12">
        <p className="kicker">Estrutura do show</p>
        <h3 className="display-md mt-4 max-w-2xl">Chegamos com tudo pronto para tocar</h3>
        <dl className="mt-10 grid gap-8 sm:grid-cols-3">
          {stats.map(([n, t]) => (
            <div key={n} className="border-t-2 border-lime pt-4">
              <dt className="font-display text-6xl font-bold leading-none text-lime md:text-7xl"><CountUp value={n} /></dt>
              <dd className="mt-3 text-soft">{t}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 border-t border-border pt-6 text-lg text-paper">
          Equipe de apoio com técnico de som e roadies para montagem, passagem de som e suporte durante todo o evento.
        </p>
      </Reveal>
    </section>
  )
}
