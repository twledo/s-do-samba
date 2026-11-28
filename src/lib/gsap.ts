import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin)

// No celular a barra de endereço some/aparece e muda a altura da viewport:
// isso não deve recalcular (e "pular") as animações no meio da rolagem.
ScrollTrigger.config({ ignoreMobileResize: true })

/** Condições usadas em todo o site com gsap.matchMedia(). */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 768px)',
  mobile: '(max-width: 767.98px)',
} as const

/** Desktop com altura suficiente para travar o Repertório sem cortar conteúdo. */
export const STAGE_QUERY = '(min-width: 768px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'

let refreshQueued = 0
/** Recalcula posições dos gatilhos uma vez por quadro, no máximo. */
export function queueRefresh() {
  cancelAnimationFrame(refreshQueued)
  refreshQueued = requestAnimationFrame(() => ScrollTrigger.refresh())
}

let installed = false
/**
 * Mantém os gatilhos certos quando a altura da página muda depois da montagem:
 * fontes web, imagens lazy e o accordion de "Formação de palco".
 */
export function installRefreshWatchers() {
  if (installed || typeof window === 'undefined') return
  installed = true

  document.fonts?.ready.then(queueRefresh)
  if (document.readyState === 'complete') queueRefresh()
  else window.addEventListener('load', queueRefresh, { once: true })

  const page = document.getElementById('root')
  if (page && 'ResizeObserver' in window) {
    let last = page.offsetHeight
    let timer = 0
    new ResizeObserver(() => {
      const h = page.offsetHeight
      if (Math.abs(h - last) < 2) return
      last = h
      window.clearTimeout(timer)
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150)
    }).observe(page)
  }
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
