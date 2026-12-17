import { useEffect } from 'react'

// Fades content in as it scrolls into view. Elements matching TARGETS inside
// <main> get the "reveal" class, then "in" once they are on screen. New
// content (loaded after an API call) is picked up by a MutationObserver.
// Visitors who prefer reduced motion see everything immediately.
const TARGETS = [
  '.section > h2', '.section > .eyebrow', '.services-grid > li', '.steps > li', '.reviews > li',
  '.faq > details', '.split > *', '.trust-list > li', '.counts > *', '.service-list > *',
  '.cta-row > *', '.page > h1', '.page > .lede', '.admin-main > h1', '.panel', 'table.data', '.next-move',
].join(',')

export function useScrollReveal(key) {
  useEffect(() => {
    const main = document.getElementById('main')
    if (!main || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    const scan = () => {
      main.querySelectorAll(TARGETS).forEach((el) => {
        if (el.classList.contains('in')) return
        const siblings = [...el.parentElement.children].filter((c) => c.matches(TARGETS))
        el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el), 5) * 90}ms`)
        el.classList.add('reveal')
        io.observe(el)
      })
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(main, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [key])
}
