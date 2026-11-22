import { Mail } from 'lucide-react'
import { PixelHeart, Sparkle } from '../common/Decor'

/** Contact image: the chibi sits beside a post box while little letters float by. `happy` gives it a small hop. */
export default function ContactScene({ happy = false }) {
  return (
    <div
      className="relative mx-auto flex h-44 w-full max-w-xs items-end justify-center sm:h-48"
      role="img"
      aria-label="Illustration of the chibi developer sitting next to a post box, waving"
    >
      <Sparkle className="twinkle absolute left-[6%] top-[8%] w-4 text-peach-400" />
      <PixelHeart className="float-tilt absolute right-[10%] top-[4%] w-5 text-blush-400 [--r:8deg]" />

      <span className="float-tilt absolute left-[8%] top-[34%] grid h-9 w-9 place-items-center rounded-xl border-2 border-ink bg-mint shadow-pop [--r:-8deg]" style={{ '--fd': '-2s' }}>
        <Mail size={18} aria-hidden="true" />
      </span>

      <img
        src="/assets/mail.png"
        alt=""
        width="640"
        height="736"
        loading="lazy"
        decoding="async"
        draggable="false"
        className={`relative block h-full w-auto transition-transform duration-300 ${happy ? '-translate-y-1.5 scale-105 -rotate-2' : ''}`}
      />
    </div>
  )
}
