import { useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { asset, contact } from '@/data'
import { ButtonLink } from '@/components/ui/button'
import { gsap, MQ, SplitText, useGSAP } from '@/lib/gsap'

const facts = ['2h30 de show', 'Até 500 pessoas', 'Som e luz próprios', 'NF e contrato']
const TAGLINE = 'para a festa cheia.'

// Contorno do "S" da Oswald 700 (unitsPerEm 1000, linha de base em y = 0).
// Como path de verdade, o traço pode ser "desenhado" com o DrawSVG.
const S_PATH =
  'M275 12Q199 12 148-15Q97-42 71-98.5Q45-155 42-245L195-268Q196-216 204.5-184Q213-152 228.5-138Q244-124 266-124Q294-124 302.5-143Q311-162 311-183Q311-233 287-267.5Q263-302 222-337L152-398Q106-437 74.5-486.5Q43-536 43-609Q43-712 104-766.5Q165-821 270-821Q335-821 374.5-799Q414-777 434.5-741.5Q455-706 462.5-666.5Q470-627 471-591L317-572Q316-608 312.5-634.5Q309-661 298-675.5Q287-690 264-690Q239-690 227.5-669Q216-648 216-627Q216-582 237.5-553.5Q259-525 294-494L361-435Q414-390 450.5-333Q487-276 487-192Q487-135 461-88.5Q435-42 387.5-15Q340 12 275 12Z'

// Onde cada palavra de "para a festa cheia." cai, em segundos: o "a" chega
// antecipado, colado no "para", e o "cheia." atrasa, no contratempo do samba.
const WORD_BEATS = [0, 0.26, 0.4, 0.78]
const CHAR_GAP = 0.034

export function Hero() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        const split = SplitText.create('[data-tagline]', { type: 'words,chars', aria: 'none' })

        // atraso de cada letra seguindo o ritmo das palavras
        const chars = split.chars
        const delays = chars.map((char) => {
          const w = split.words.findIndex((word) => word.contains(char))
          const c = Array.prototype.indexOf.call(split.words[w].children, char)
          return (WORD_BEATS[w] ?? 0) + c * CHAR_GAP
        })
        const last = chars.at(-1)!
        const landing = 0.55 + (delays.at(-1) ?? 1) + 0.12

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.from('[data-hero-kicker]', { autoAlpha: 0, y: 14, duration: 0.5 })
          .from('[data-s-path]', { drawSVG: '0% 0%', duration: 1.15, ease: 'power2.inOut' }, 0.05)
          .from('[data-hero-name]', { autoAlpha: 0, yPercent: 45, duration: 0.6 }, 0.2)
          // CTA cedo: quem quer contratar não espera a animação terminar
          .from('[data-hero-copy]', { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.08 }, 0.35)
          .from(
            chars.filter((c) => c !== last),
            {
              autoAlpha: 0,
              yPercent: 115,
              rotate: (i) => (i % 2 ? -10 : 8),
              duration: 0.5,
              ease: 'back.out(2.4)',
              stagger: (i) => delays[i],
            },
            0.55,
          )
          // o ponto final é a batida do surdo: cai com peso e acende o S
          .from(last, { autoAlpha: 0, yPercent: -160, scale: 1.6, duration: 0.42, ease: 'bounce.out' }, landing - 0.3)
          .to('[data-s-path]', { fillOpacity: 1, duration: 0.07, ease: 'none' }, landing)
          .to('[data-s-path]', { fillOpacity: 0, duration: 0.9, ease: 'power2.out' }, landing + 0.12)
          .from('[data-hero-figure]', { autoAlpha: 0, scale: 0.94, rotate: 3, duration: 0.95, ease: 'expo.out' }, 0.25)
          .from('[data-hero-caption]', { autoAlpha: 0, y: 12, rotate: -6, duration: 0.5, ease: 'back.out(2)' }, 0.85)

        // parallax leve: a foto desce mais devagar que a página (sem zoom,
        // a imagem tem só 609px de largura)
        gsap.to('[data-hero-figure-wrap]', {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })

        return () => split.revert()
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="inicio" aria-labelledby="hero-title" className="relative overflow-hidden pt-16">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-12 pt-6 sm:px-6 md:grid-cols-12 md:items-end md:pb-20 md:pt-14">
        <div className="md:col-span-7">
          <p data-hero-kicker className="kicker">
            Samba e pagode · {contact.base.split(',')[0]}
          </p>
          <h1 id="hero-title" className="display-xl mt-5">
            <span className="sr-only">S</span>
            <svg
              aria-hidden="true"
              viewBox="0 -821 514 833"
              className="inline-block h-[0.833em] w-[0.514em] overflow-visible align-[-0.012em]"
            >
              <path
                data-s-path
                d={S_PATH}
                fill="var(--lime)"
                fillOpacity={0}
                stroke="var(--lime)"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            </svg>
            {' '}
            <span data-hero-name className="inline-block">do Samba</span>
            <span className="sr-only"> {TAGLINE}</span>
            <span data-tagline aria-hidden="true" className="mt-2 block text-lime">
              {TAGLINE}
            </span>
          </h1>
          <p data-hero-copy className="mt-6 max-w-lg text-lg text-soft md:text-xl">
            Samba de raiz e pagode para shows, eventos e marcas. Quatro amigos, repertório ensaiado e estrutura própria.
          </p>
          <div data-hero-copy className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="#contato" size="lg">Pedir orçamento</ButtonLink>
            <ButtonLink href="#quem-somos" size="lg" variant="outline">
              Conhecer o grupo <ArrowDown />
            </ButtonLink>
          </div>
        </div>

        <div data-hero-figure-wrap className="md:col-span-5">
          <figure data-hero-figure className="relative -rotate-[1.5deg]">
            <div className="overflow-hidden rounded-[1.75rem] bg-paper ring-1 ring-border">
              <img
                src={asset('integrantes.png')}
                alt="Os quatro integrantes do S do Samba com violão, saxofone, tantã e pandeiro"
                width={610}
                height={452}
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
            <figcaption
              data-hero-caption
              className="absolute -bottom-4 left-4 rotate-2 rounded-full bg-teal px-4 py-1.5 text-sm font-bold text-ink"
            >
              Abner, Matias, Cristian e Jean
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="border-y border-border bg-ink2">
        <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 py-4 text-sm font-medium text-soft sm:px-6">
          {facts.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
