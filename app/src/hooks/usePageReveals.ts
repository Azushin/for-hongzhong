import { useLayoutEffect, type RefObject } from 'react'

const revealTargets = [
  '.feature-line', '.story-photo', '.story > *', '.intro > *',
  '.ethos', '.green-section .eyebrow', '.green-section h2', '.paths > a',
  '.selection-title', '.home-tiles > a', '.closing-inner > *',
  '.split + .prose > *', '.service-list details', '.featured > *',
  '.collection > h2', '.collection > p', '.catalog > a', '.foot-main > *', '.fineprint',
].join(',')

export function usePageReveals(main: RefObject<HTMLElement | null>, path: string, search: string) {
  useLayoutEffect(() => {
    const site = main.current?.parentElement
    // 保持原生滚动，不拦截触摸、键盘或浏览器返回。未支持动画时直接显示完整内容。
    if (!site || !['/', '/about', '/services', '/products'].includes(path)
      || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = site.querySelectorAll(revealTargets)
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        entry.target.classList.add('arriving')
      }
    }, {rootMargin: '0px 0px 8px'})
    items.forEach(item => observer.observe(item))
    return () => {
      observer.disconnect()
      items.forEach(item => item.classList.remove('arriving'))
    }
  }, [main, path, search])
}
