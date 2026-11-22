import { useEffect, useMemo, useRef } from 'react'

/**
 * Page background, fixed behind every section: an animated night sky.
 * Styling lives in index.css (".ambient" section). The star fields are
 * generated once from a fixed seed, so the sky looks the same on every load.
 */

function rng(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const TINTS = ['#ffffff', '#ffffff', '#dfe8ff', '#ffe9d6', '#e6dcff']

/** A square tile of soft dots, returned as CSS background-image layers. */
function dots(count, seed, tile, rMin, rMax) {
  const rand = rng(seed)
  return Array.from({ length: count }, () => {
    const r = rMin + rand() * (rMax - rMin)
    const pad = r + 4
    const x = Math.round(pad + rand() * (tile - pad * 2))
    const y = Math.round(pad + rand() * (tile - pad * 2))
    const c = TINTS[Math.floor(rand() * TINTS.length)]
    return `radial-gradient(circle ${r.toFixed(1)}px at ${x}px ${y}px, ${c} 0%, ${c} 40%, transparent 100%)`
  }).join(',')
}

// [tile size px, dots, seed, min radius, max radius, drift seconds, flicker seconds, flicker delay]
const FIELDS = [
  [420, 26, 11, 0.9, 1.5, 160, 4.2, '0s'],
  [420, 26, 23, 0.9, 1.5, 160, 5.6, '-2.4s'],
  [560, 14, 37, 1.5, 2.3, 110, 6.4, '-1s'],
  [560, 14, 41, 1.5, 2.3, 110, 4.8, '-3.2s'],
  [760, 7, 59, 2.4, 3.4, 80, 7.2, '-4s'],
]
const LAYERS = [[0, 1, 5], [2, 3, 11], [4, 4, 18]] // [first field, last field, parallax strength]

const SHOOTING = [
  { '--x': '78%', '--y': '4%', '--dur': '11s', '--sd': '1s' },
  { '--x': '96%', '--y': '24%', '--dur': '14s', '--sd': '5s' },
  { '--x': '58%', '--y': '12%', '--dur': '17s', '--sd': '9s' },
  { '--x': '88%', '--y': '46%', '--dur': '13s', '--sd': '12s' },
]

export default function AmbientBackground() {
  const root = useRef(null)

  const fields = useMemo(
    () =>
      FIELDS.map(([tile, n, seed, r1, r2, dur, tw, td]) => ({
        '--t': `${tile}px`,
        '--dur': `${dur}s`,
        '--tw': `${tw}s`,
        '--td': td,
        backgroundImage: dots(n, seed, tile, r1, r2),
      })),
    [],
  )

  // Gentle parallax: the sky layers shift a few pixels with the pointer.
  useEffect(() => {
    const el = root.current
    if (!el || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined
    let raf = 0
    const onMove = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        el.style.setProperty('--py', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={root} className="ambient" aria-hidden="true">
      <div className="space-par" style={{ '--k': 8 }}>
        <div className="ambient-blob b1" />
        <div className="ambient-blob b2" />
        <div className="ambient-blob b3" />
        <div className="galaxy" />
      </div>

      {LAYERS.map(([from, to, k]) => (
        <div key={k} className="space-par" style={{ '--k': k }}>
          {fields.slice(from, to + 1).map((f, i) => (
            <div key={i} className="stars" style={f} />
          ))}
        </div>
      ))}

      {SHOOTING.map((style, i) => (
        <i key={i} className="shoot" style={style} />
      ))}
    </div>
  )
}
