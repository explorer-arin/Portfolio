import { useEffect, useRef, useState } from 'react'
import { Mail, Github, Linkedin, ArrowUpRight, Check, Copy } from 'lucide-react'
import Container from '../common/Container'
import Reveal from '../common/Reveal'
import { Sparkle, Star } from '../common/Decor'
import ContactScene from '../chibi/ContactScene'
import { site } from '../../data/portfolioData'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API can be unavailable on non-secure origins or older mobile browsers.
      const textarea = document.createElement('textarea')
      textarea.value = site.email
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const success = document.execCommand('copy')
      textarea.remove()
      if (success) {
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), 1800)
      }
    }
  }

  const social = [
    { label: 'GitHub', href: site.github, Icon: Github, detail: 'Projects & code', tint: 'bg-lav-200' },
    { label: 'LinkedIn', href: site.linkedin, Icon: Linkedin, detail: 'Professional profile', tint: 'bg-sky' },
  ]

  return (
    <section id="contact" className="page-section surface-c isolate overflow-hidden">
      <Container className="relative max-w-6xl">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-paper shadow-pop-lav-lg">
            <div className="grid lg:grid-cols-[1.1fr_.9fr]">
              <div className="relative p-6 sm:p-9 lg:p-11">
                <Star className="twinkle absolute right-6 top-6 hidden w-6 text-[#FFD36B] sm:block" />
                <p className="sticker mb-4 -rotate-1">
                  <Sparkle className="h-3.5 w-3.5 text-peach-400" />
                  Get in touch
                </p>
                <h2 className="max-w-xl text-balance font-display text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
                  Have a problem worth <span className="bg-[linear-gradient(transparent_62%,rgba(82,196,155,.35)_62%,rgba(82,196,155,.35)_92%,transparent_92%)] px-1 text-lav-600">solving?</span>
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-7 text-ink-soft sm:text-base sm:leading-8">
                  I’m always glad to connect with people building thoughtful things with data, machine learning, and AI. Let’s exchange ideas or explore a collaboration.
                </p>
                <a
                  href={`mailto:${site.email}?subject=Let%27s%20connect`}
                  className="btn btn-primary group mt-7"
                >
                  <Mail size={16} /> Start a conversation
                  <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>

              <div className="border-t-2 border-dashed border-ink/25 bg-lav-100 p-6 sm:p-9 lg:border-l-2 lg:border-t-0 lg:p-10">
                <ContactScene happy={copied} />

                <div className="mt-5 flex flex-col gap-3 rounded-2xl border-2 border-ink bg-paper p-4 shadow-pop sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink-mute">Email address</p>
                    <a href={`mailto:${site.email}`} className="mt-1 block break-words text-sm font-bold text-ink transition hover:text-lav-600">{site.email}</a>
                  </div>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label={copied ? 'Email address copied' : 'Copy email address'}
                    title={copied ? 'Copied' : 'Copy email address'}
                    className={`inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border-2 border-ink px-3.5 py-2 text-xs font-extrabold text-ink transition active:scale-95 sm:self-auto ${copied ? 'bg-mint' : 'bg-peach-100 hover:bg-peach'}`}
                  >
                    {copied ? <Check size={14} className="text-mint-700" /> : <Copy size={14} />}
                    <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <p className="mb-3 mt-6 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink-mute">Find me online</p>
                <div className="grid gap-2.5 min-[480px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {social.map(({ label, href, Icon, detail, tint }) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-2xl border-2 border-ink/20 bg-paper p-3 transition hover:-translate-y-0.5 hover:border-ink hover:shadow-pop">
                      <span className={`grid h-10 w-10 place-items-center rounded-xl border-2 border-ink text-ink ${tint}`}><Icon size={18} /></span>
                      <span className="min-w-0 flex-1"><span className="block text-sm font-extrabold text-ink">{label}</span><span className="mt-0.5 block text-xs text-ink-mute">{detail}</span></span>
                      <ArrowUpRight size={15} className="text-ink-mute transition group-hover:text-lav-600" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
