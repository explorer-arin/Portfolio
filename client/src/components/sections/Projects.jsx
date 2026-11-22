import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Code2, ExternalLink, X } from 'lucide-react'
import SectionHeading from '../common/SectionHeading'
import Container from '../common/Container'
import Reveal from '../common/Reveal'
import spotlight from '../../hooks/useSpotlight'
import useAutoScroll from '../../hooks/useAutoScroll'
import useLoopCopy from '../../hooks/useLoopCopy'
import useMediaQuery from '../../hooks/useMediaQuery'
import useApi from '../../hooks/useApi'
import { optimizeImage } from '../../api/client'

const MOBILE_COUNT = 8 // 2 rows x 2 columns visible, the rest drift in
const MAX_PROJECTS = 12 // 2 rows x 3 columns visible on md+

// Each card gets its own pastel backdrop (shown when a project has no image yet).
const tints = ['bg-lav-200', 'bg-peach', 'bg-mint', 'bg-blush', 'bg-sky', 'bg-peach-100']

// First sentence of the description, trimmed at a word boundary for small cards.
function summarize(text = '', max = 70) {
  const first = text.split(/(?<=[.!?])\s/)[0].trim()
  if (first.length <= max) return first
  const cut = first.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:\-–]+$/, '')
  return `${cut}…`
}

function ProjectCard({ project, tint, copy, onOpen }) {
  const { title, description, image_url, link } = project
  return (
    <article
      onPointerMove={spotlight}
      aria-hidden={copy || undefined}
      className={`card-hover group relative grid h-full min-w-0 overflow-hidden rounded-2xl border-2 border-ink bg-paper ${
        link ? 'grid-rows-[60%_25%_10%]' : 'grid-rows-[60%_1fr]'
      }`}
    >
      {/* Image window: 60% of the card */}
      <div
        className={`relative min-h-0 w-full overflow-hidden border-b-2 border-ink bg-[radial-gradient(rgba(255,255,255,.12)_1px,transparent_1.4px)] [background-size:12px_12px] ${tint}`}
      >
        {image_url ? (
          <img
            src={optimizeImage(image_url, 640)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-ink/70">
            <Code2 size={34} aria-hidden="true" />
          </div>
        )}
        {/* foil shine on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-tr from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
      </div>

      {/* Title + description: 25% of the card */}
      <div className="flex min-h-0 flex-col justify-center overflow-hidden px-3 md:px-4">
        {/* The title button stretches over the whole card, so clicking anywhere opens the details. */}
        <h3 className="min-w-0 truncate font-display text-[15px] font-semibold leading-tight tracking-tight md:text-lg">
          <button
            type="button"
            onClick={() => onOpen(project)}
            tabIndex={copy ? -1 : undefined}
            aria-haspopup="dialog"
            className="max-w-full cursor-pointer truncate text-left before:absolute before:inset-0 before:content-[''] focus-visible:underline focus-visible:outline-none"
          >
            {title}
          </button>
        </h3>

        <p className="mt-0.5 line-clamp-2 text-xs leading-[1.1rem] text-ink-soft md:mt-1 md:text-[13px] md:leading-[1.15rem]">
          <span className="md:hidden">{summarize(description)}</span>
          <span className="hidden md:inline">{description}</span>
        </p>
      </div>

      {/* Repository link: 10% of the card */}
      {link && (
        <div className="relative z-10 flex min-h-0 items-center border-t-2 border-dashed border-ink/15 px-3 text-xs font-extrabold text-ink md:px-4 md:text-[13px]">
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            tabIndex={copy ? -1 : undefined}
            className="group/link flex w-full items-center justify-between transition-colors hover:text-lav-600"
          >
            <span className="truncate">View repository</span>
            <ExternalLink size={14} aria-hidden="true" className="flex-none transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
          </a>
        </div>
      )}
    </article>
  )
}

// Full project details: big image, the whole description, and the repository link.
function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null)
  const { title, description, image_url, link } = project

  useEffect(() => {
    const previous = document.activeElement
    const onKey = (e) => e.key === 'Escape' && onClose()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-pop-lav-lg"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-paper text-ink transition hover:bg-lav-200"
        >
          <X size={18} aria-hidden="true" />
        </button>

        {image_url && (
          <div className="border-b-2 border-ink bg-lav-200">
            <img src={optimizeImage(image_url, 1200)} alt={`${title} screenshot`} className="max-h-[22rem] w-full object-cover" />
          </div>
        )}

        <div className="space-y-4 p-5 sm:p-6">
          <h3 className="pr-10 font-display text-2xl font-semibold text-ink">{title}</h3>
          <p className="whitespace-pre-line text-sm leading-7 text-ink-soft sm:text-[15px]">{description}</p>
          {link && (
            <a href={link} target="_blank" rel="noreferrer" className="btn btn-primary !min-h-0 !px-5 !py-2.5 text-sm">
              View repository <ExternalLink size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function Projects() {
  const railRef = useRef(null)
  const isWeb = useMediaQuery('(min-width: 768px)')
  const [selected, setSelected] = useState(null)
  const { data: projects, loading, error } = useApi('/api/projects', [])

  const shown = useMemo(
    () => projects.slice(0, isWeb ? MAX_PROJECTS : MOBILE_COUNT),
    [projects, isWeb]
  )

  // The second copy (for the endless drift) only exists once the cards overflow the row;
  // otherwise it would show up as a duplicate of your project.
  const loop = useLoopCopy(railRef, shown.length)
  useAutoScroll(railRef, { enabled: loop })

  // Always 2 rows, so an odd count leaves an empty slot; a spacer keeps the loop seamless.
  const needsSpacer = shown.length % 2 === 1

  return (
    <section id="projects" className="page-section surface-a isolate overflow-hidden">
      <Container>
        <SectionHeading
          eyebrow="Selected work"
          title={<>Projects with <span className="text-gradient">purpose.</span></>}
          description="Projects that connect data science, machine learning, and practical AI applications."
        />

        <Reveal>
          {/* 2 rows always. 2 columns visible on mobile, 3 on md+. Drifts sideways, pauses on hover/touch, swipeable. */}
          <div
            ref={railRef}
            className="rail grid grid-flow-col auto-cols-[calc((100%-0.75rem)/2)] grid-rows-[repeat(2,15rem)] gap-3 overflow-x-auto px-1 pb-4 pt-2 md:auto-cols-[calc((100%-2.5rem)/3)] md:grid-rows-[repeat(2,17rem)] md:gap-5"
            aria-label="Projects"
          >
            {shown.map((project, i) => (
              <ProjectCard key={project.id} project={project} tint={tints[i % tints.length]} onOpen={setSelected} />
            ))}
            {needsSpacer && <div aria-hidden="true" />}
            {loop && shown.map((project, i) => (
              <ProjectCard key={`${project.id}-copy`} project={project} tint={tints[i % tints.length]} onOpen={setSelected} copy />
            ))}
            {loop && needsSpacer && <div aria-hidden="true" />}
          </div>
        </Reveal>
        {loading && <p className="mt-2 text-center text-sm text-ink-mute" role="status">Loading projects…</p>}
        {error && <p className="mt-2 text-center text-sm text-ink-mute" role="alert">Couldn’t load projects right now. Please try again later.</p>}
        {!loading && !error && projects.length === 0 && <p className="mt-2 text-center text-sm text-ink-mute">Projects are coming soon.</p>}
      </Container>

      {selected && <ProjectModal project={selected} onClose={() => setSelected(null)} />}
    </section>
  )
}
