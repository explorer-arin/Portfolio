import Reveal from './Reveal'
import { Sparkle, Squiggle } from './Decor'

export default function SectionHeading({ eyebrow, title, description }) {
  return (
    <Reveal className="mb-8 max-w-2xl sm:mb-10">
      <p className="sticker mb-4 -rotate-1">
        <Sparkle className="h-3.5 w-3.5 text-peach-400" />
        {eyebrow}
      </p>
      <h2 className="text-balance font-display text-3xl font-bold leading-[1.1] tracking-tight text-cream sm:text-4xl lg:text-5xl">{title}</h2>
      <Squiggle className="mt-3 h-3 w-24 text-lav-400" />
      {description && <p className="mt-4 max-w-xl text-base leading-7 text-[#D9D4EE]">{description}</p>}
    </Reveal>
  )
}
