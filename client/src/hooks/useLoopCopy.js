import { useLayoutEffect, useRef, useState } from 'react'

/**
 * The drifting rows (projects, skills) render their items twice (A, A) so the loop
 * is seamless. The second copy must stay out of sight: it is only rendered when it
 * would start at (or beyond) the right edge of the row. With only a few items it would
 * start inside the visible area and show up as a duplicate next to the real one.
 *
 * Returns true when the copy is needed. Pass the number of real items so the row is
 * measured again when data arrives or changes; it also re-measures on resize.
 */
export default function useLoopCopy(ref, count) {
  const [loop, setLoop] = useState(false)
  const loopRef = useRef(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined

    const measure = () => {
      const kids = Array.from(el.children)
      // With the copy on screen the first half is the real set.
      const set = loopRef.current ? kids.slice(0, kids.length / 2) : kids
      let needs = false
      if (set.length) {
        const style = getComputedStyle(el)
        const inner = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        const gap = parseFloat(style.columnGap) || 0
        // offsetLeft/offsetWidth ignore hover/reveal transforms, so they stay stable.
        const left = Math.min(...set.map((k) => k.offsetLeft))
        const right = Math.max(...set.map((k) => k.offsetLeft + k.offsetWidth))
        // The copy starts one gap after the set; allow ~2px for sub-pixel rounding.
        needs = right - left + gap >= inner - 2
      }
      if (needs !== loopRef.current) {
        loopRef.current = needs
        setLoop(needs)
      }
    }

    measure()
    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure)
      ro.observe(el)
    } else {
      window.addEventListener('resize', measure)
    }
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ref, count])

  return loop
}
