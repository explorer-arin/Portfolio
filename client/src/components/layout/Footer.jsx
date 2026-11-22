import { ArrowUp, Heart } from 'lucide-react'
import { PixelHeart, Star } from '../common/Decor'

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t-2 border-dashed border-white/15 bg-[#0a0820]/60 backdrop-blur-sm">
      <Star className="twinkle pointer-events-none absolute left-[22%] top-4 hidden w-4 text-[#FFD36B] sm:block" />
      <PixelHeart className="float-tilt pointer-events-none absolute right-[24%] top-5 hidden w-4 text-blush-400 sm:block" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-center gap-4 px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:flex-row sm:gap-6 sm:px-8">
        <img
          src="/assets/avatar.png"
          alt=""
          width="44"
          height="44"
          loading="lazy"
          className="h-11 w-11 rounded-full border-2 border-ink bg-lav-200 object-cover object-top"
        />
        <p className="flex flex-wrap items-center justify-center gap-1.5 text-center text-sm font-semibold text-[#D9D4EE]">
          Made with <Heart size={14} className="text-blush-400" fill="currentColor" aria-label="love" /> by{' '}
          <span className="font-extrabold text-cream">Arin Sharma</span>
        </p>
        <a href="#home" className="sticker transition hover:-translate-y-0.5 hover:bg-peach-100">
          Back to top <ArrowUp size={13} aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
