import { useEffect, useRef, useState } from 'react'
import { PixelHeart, Sparkle, Star } from '../common/Decor'

/**
 * The hero image. The character floats on its own; hovering or tapping it
 * perks it up (a "Hi!" bubble) and tapping also pops a few sparkles.
 */
export default function HeroVisual() {
  const [hover, setHover] = useState(false)
  const [tap, setTap] = useState(false)
  const [sparks, setSparks] = useState([])
  const nextId = useRef(0)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }

  const onTap = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    const batch = Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.6
      const dist = 36 + Math.random() * 28
      return { id: nextId.current++, x, y, sx: `${Math.cos(angle) * dist}px`, sy: `${Math.sin(angle) * dist}px` }
    })
    setSparks((s) => [...s, ...batch])
    setTap(true)
    later(() => setSparks((s) => s.filter((p) => !batch.includes(p))), 900)
    later(() => setTap(false), 1900)
  }

  const happy = hover || tap

  return (
    <div
      role="img"
      aria-label="Illustration of Arin as a chibi developer with headphones, waving beside a laptop"
      className="relative mx-auto aspect-[520/470] w-[min(80vw,19rem)] cursor-pointer select-none sm:w-[26rem] lg:w-full lg:max-w-[32.5rem]"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onClick={onTap}
    >
      {/* soft glow behind the character */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(167,139,250,.38),rgba(236,72,153,.12)_45%,transparent_68%)] blur-2xl" />

      {/* floating bits, kept few and slow */}
      <Sparkle className="twinkle absolute left-[18%] top-[30%] z-20 w-[5%] text-peach-400 sm:w-[4.5%]" />
      <Star className="twinkle absolute right-[6%] top-[14%] z-20 w-[6%] text-[#FFD36B]" style={{ '--fd': '-1.2s' }} />
      <PixelHeart className="float-tilt absolute right-[3%] top-[66%] z-20 w-[7%] text-blush-400 [--r:6deg]" />

      <span className="float-tilt absolute left-[2%] top-[44%] z-20 rounded-xl border-2 border-ink bg-lav-200 px-2 py-0.5 font-mono text-xs font-medium text-ink shadow-pop [--r:-6deg] sm:text-sm">
        {'{ }'}
      </span>

      <div
        aria-hidden="true"
        className="float-tilt absolute left-[-3%] top-[10%] z-0 hidden w-[31%] overflow-hidden rounded-xl border-2 border-ink bg-paper font-mono text-[10px] leading-4 shadow-pop [--r:-3deg] sm:block lg:text-[11px]"
      >
        <div className="flex gap-1 border-b-2 border-ink bg-peach-100 px-2 py-1">
          <i className="h-1.5 w-1.5 rounded-full bg-blush-400" />
          <i className="h-1.5 w-1.5 rounded-full bg-peach-400" />
          <i className="h-1.5 w-1.5 rounded-full bg-mint-500" />
        </div>
        <p className="whitespace-nowrap px-2 py-1.5 text-ink-soft">
          <span className="text-lav-600">&gt;&gt;&gt;</span> fit(data)
          <br />
          <span className="text-mint-700"># keep learning</span>
          <span className="caret text-lav-600">▍</span>
        </p>
      </div>

      <div className="float-y absolute inset-0 z-10">
        <img
          src="/assets/Hero.png"
          alt=""
          width="720"
          height="941"
          decoding="async"
          draggable="false"
          className={`mx-auto block h-full w-auto transition-transform duration-300 ${happy ? 'scale-[1.03]' : ''}`}
        />
      </div>

      {happy && (
        <span
          aria-hidden="true"
          className="pop-in absolute left-[66%] top-[-5%] z-30 whitespace-nowrap rounded-2xl rounded-bl-sm border-2 border-ink bg-paper px-3 py-1 text-xs font-extrabold text-ink shadow-pop sm:text-sm"
        >
          Hi there! ✨
        </span>
      )}

      {sparks.map((p) => (
        <Sparkle
          key={p.id}
          className="spark h-4 w-4 text-peach-400"
          style={{ left: `${p.x}%`, top: `${p.y}%`, '--sx': p.sx, '--sy': p.sy }}
        />
      ))}
    </div>
  )
}
