import { ScrollTrigger } from './gsap'

// Rolagem suave dos links âncora feita em JS.
// O `scroll-behavior: smooth` no CSS briga com o ScrollTrigger (ele reposiciona a
// rolagem ao recalcular os gatilhos e o navegador "anima" esse salto), então o
// suave fica só nos cliques, respeitando a preferência de movimento reduzido.

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function scrollPadding() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
}

function targetTop(el: HTMLElement) {
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - scrollPadding())
}

function focusTarget(el: HTMLElement) {
  if (!el.hasAttribute('tabindex') && !el.matches('a[href], button, input, select, textarea')) {
    el.setAttribute('tabindex', '-1')
  }
  el.focus({ preventScroll: true })
}

// O menu mobile (Sheet) trava a rolagem do body enquanto fecha; espera liberar.
function whenScrollUnlocked(cb: () => void, tries = 60) {
  const locked = document.body.hasAttribute('data-scroll-locked') || getComputedStyle(document.body).overflow === 'hidden'
  if (!locked || tries <= 0) return cb()
  requestAnimationFrame(() => whenScrollUnlocked(cb, tries - 1))
}

export function goToHash(hash: string, smooth = true) {
  const id = decodeURIComponent(hash.replace(/^#/, ''))
  const el = id ? document.getElementById(id) : null
  if (!el) return false
  whenScrollUnlocked(() => {
    window.scrollTo({ top: targetTop(el), behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' })
    focusTarget(el)
  })
  return true
}

let installed = false
export function installAnchorScroll() {
  if (installed) return
  installed = true

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
    if (!a) return
    const hash = a.getAttribute('href') ?? ''
    if (hash.length < 2) return
    if (goToHash(hash)) {
      e.preventDefault()
      if (location.hash !== hash) history.pushState(null, '', hash)
    }
  })

  // Voltar/avançar no histórico entre âncoras.
  window.addEventListener('popstate', () => {
    if (location.hash) goToHash(location.hash, false)
  })

  // Entrou direto em /#secao: corrige a posição depois que os gatilhos
  // (que adicionam espaço ao travar seções) foram calculados. Reaplica a cada
  // recálculo dos primeiros segundos, até a pessoa mexer na página.
  if (location.hash) {
    let touched = false
    const stop = () => (touched = true)
    for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) {
      window.addEventListener(ev, stop, { once: true, passive: true })
    }
    const fix = () => !touched && goToHash(location.hash, false)
    ScrollTrigger.addEventListener('refresh', fix)
    window.setTimeout(() => ScrollTrigger.removeEventListener('refresh', fix), 4000)
    if (document.readyState === 'complete') requestAnimationFrame(fix)
    else window.addEventListener('load', () => requestAnimationFrame(fix), { once: true })
  }
}
