import { useEffect } from 'react'

// 手机键盘和应用内工具栏可能只缩小可视区域，仅在输入框被遮挡时调整位置。
export function useMobileKeyboard() {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    let timer = 0
    const adjust = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        const input = document.activeElement
        if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) return
        if (input.readOnly || !input.matches('textarea,input:not([type="radio"]):not([type="checkbox"])')) return
        if (viewport.scale > 1.05) return
        const box = input.getBoundingClientRect()
        const top = Math.max(viewport.offsetTop, document.querySelector('.mast')?.getBoundingClientRect().bottom ?? 0) + 10
        const bottom = viewport.offsetTop + viewport.height - 12
        if (bottom <= top || box.height > bottom - top) return
        if (box.bottom > bottom) window.scrollBy(0, box.bottom - bottom)
        else if (box.top < top) window.scrollBy(0, box.top - top)
      }, 140)
    }
    viewport.addEventListener('resize', adjust)
    document.addEventListener('focusin', adjust)
    return () => {
      clearTimeout(timer)
      viewport.removeEventListener('resize', adjust)
      document.removeEventListener('focusin', adjust)
    }
  }, [])
}
