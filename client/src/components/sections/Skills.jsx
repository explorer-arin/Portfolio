import { useRef } from 'react'
import Container from '../common/Container'
import SectionHeading from '../common/SectionHeading'
import Reveal from '../common/Reveal'
import useAutoScroll from '../../hooks/useAutoScroll'
import useLoopCopy from '../../hooks/useLoopCopy'
import useApi from '../../hooks/useApi'
import { optimizeImage } from '../../api/client'
import { Bot, BrainCircuit, Database, Network, Workflow, Braces, Cloud, Code2 } from 'lucide-react'

// Skills come from the backend. A skill has either a Devicon `logo` path or a Lucide `icon` name.
const iconMap = { Bot, BrainCircuit, Database, Network, Workflow, Braces, Cloud, Code2 }

const logoBase = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/'

// Pastel tile colours, cycled by position so both copies of the loop match.
const tints = ['bg-lav-100', 'bg-peach-100', 'bg-mint-100', 'bg-blush-100', 'bg-sky-100']

function SkillTile({ skill, tint, copy }) {
  const Icon = iconMap[skill.icon] || Code2
  // Uploaded icon first; older skills fall back to their Devicon logo, then a built-in icon.
  const src = skill.icon_url ? optimizeImage(skill.icon_url, 96) : skill.logo ? `${logoBase}${skill.logo}` : null
  return (
    <li
      aria-hidden={copy || undefined}
      className={`flex min-h-[4.75rem] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-ink/80 p-1.5 text-center transition duration-300 sm:min-h-[6.5rem] sm:gap-2.5 sm:p-3 hover:border-ink hover:shadow-pop-lav motion-safe:hover:-translate-y-1 motion-safe:hover:-rotate-2 ${tint}`}
    >
      <span className={`grid h-7 w-7 shrink-0 place-items-center sm:h-9 sm:w-9 ${src ? 'rounded-lg bg-white/90 p-[3px]' : ''}`}>
        {src ? (
          <img
            src={src}
            alt=""
            width="32"
            height="32"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain"
          />
        ) : (
          <Icon className="h-6 w-6 text-lav-600 sm:h-7 sm:w-7" aria-hidden="true" />
        )}
      </span>
      <span className="text-[10.5px] font-bold leading-tight text-ink [overflow-wrap:anywhere] min-[480px]:text-xs sm:text-sm">{skill.name}</span>
    </li>
  )
}

export default function Skills() {
  const railRef = useRef(null)
  const { data: techStack, loading, error } = useApi('/api/skills', [])
  // The second copy (for the endless drift) only exists once the tiles overflow the row.
  const loop = useLoopCopy(railRef, techStack.length)
  useAutoScroll(railRef, { enabled: loop })

  return (
    <section id="skills" className="page-section surface-b">
      <Container>
        <div className="relative">
          <SectionHeading
            eyebrow="Tools of the trade"
            title={<>My tech <span className="text-gradient">stack.</span></>}
            description="The languages, libraries, and tools I’m learning and using across data science, machine learning, and AI projects."
          />

          {/* A chibi peeks over the rail with a hint on how to use it */}
          <div className="pointer-events-none absolute -bottom-3 right-0 hidden items-end gap-2 md:flex" aria-hidden="true">
            <p className="mb-8 -rotate-6 font-hand text-xl leading-none text-lav">hover to pause,<br />swipe to browse!</p>
            <img src="/assets/lying-left.png" alt="" width="760" height="532" loading="lazy" decoding="async" className="float-y h-auto w-36 lg:w-44" />
          </div>
        </div>

        <Reveal>
          {/* 3 rows that drift sideways and can be swiped: 4 columns visible on phones, 5 on tablets, 7 on laptops. */}
          <ul ref={railRef} className="rail skills-rail" aria-label="Technologies I work with">
            {techStack.map((skill, i) => (
              <SkillTile key={skill.id} skill={skill} tint={tints[i % tints.length]} />
            ))}
            {loop && techStack.map((skill, i) => (
              <SkillTile key={`${skill.id}-copy`} skill={skill} tint={tints[i % tints.length]} copy />
            ))}
          </ul>
        </Reveal>
          {loading && <p className="mt-4 text-center text-sm text-ink-mute" role="status">Loading skills…</p>}
          {error && <p className="mt-4 text-center text-sm text-ink-mute" role="alert">Couldn’t load skills right now. Please try again later.</p>}
      </Container>
    </section>
  )
}
