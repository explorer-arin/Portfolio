import {
  ArrowRight,
  ArrowDownRight,
  BrainCircuit,
  Database,
  Workflow,
} from "lucide-react";
import useTypewriter from "../../hooks/useTypewriter";
import { site } from "../../data/portfolioData";
import useApi from "../../hooks/useApi";
import { apiUrl } from "../../api/client";
import HeroVisual from "../chibi/HeroVisual";
import Container from "../common/Container";

// Roles the heading types out, one after another.
const ROLES = ["Data Analyst", "Data Scientist", "AI Engineer", "ML Engineer"];

export default function Hero() {
  const typed = useTypewriter(ROLES);
  const { data: resume } = useApi("/api/resume");
  const resumeHref = apiUrl(resume?.download_url);
  return (
    <section
      id="home"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-[var(--header-h)]"
    >
      <Container className="relative grid items-center gap-5 py-5 sm:gap-8 sm:py-10 lg:grid-cols-[1.02fr_.98fr] lg:gap-12 lg:py-16">
        {/* ───────── Chibi illustration (top + centered on mobile, right on desktop) ───────── */}
        <div className="rise order-1 lg:order-2" style={{ "--d": "250ms" }}>
          <HeroVisual />
        </div>

        {/* ───────── Description (below the character on mobile, left on desktop) ───────── */}
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <p className="rise sticker mb-4 -rotate-2" style={{ "--d": "100ms" }}>
            <span className="wave-hand text-base" aria-hidden="true">
              👋
            </span>
            Hey there
          </p>

          <h1 className="line-mask text-[clamp(2.1rem,7vw,3.6rem)] font-bold text-cream leading-[1.08] tracking-[-.02em]">
            <span style={{ "--d": "200ms" }}>
              I&apos;m{" "}
              <span className="bg-[linear-gradient(transparent_60%,rgba(165,139,232,.55)_60%,rgba(165,139,232,.55)_92%,transparent_92%)] px-1">
                {site.name}
              </span>
              <span className="text-lav">.</span>
            </span>
          </h1>

          {/* Typing effect. Screen readers get the full list once; the animated text is hidden from them. */}
          <p
            className="rise mt-3 min-h-[2.2rem] font-display text-[clamp(1.15rem,4vw,1.75rem)] font-semibold leading-tight text-[#E8E3F7]"
            style={{ "--d": "350ms" }}
          >
            <span className="sr-only">Aspiring {ROLES.join(", ")}.</span>
            <span aria-hidden="true">
              <span>Aspiring </span>
              <span className="text-lav">
                {typed === null ? ROLES.join(" · ") : typed}
              </span>
              {typed !== null && (
                <span className="caret ml-0.5 font-light text-lav">|</span>
              )}
            </span>
          </p>

          <p
            className="rise mx-auto mt-4 max-w-xl text-[15px] leading-7 text-[#D9D4EE] sm:text-base sm:leading-8 lg:mx-0"
            style={{ "--d": "500ms" }}
          >
            I turn messy data into meaningful insights, and ideas into working AI.
            I'm building a solid foundation in analytics, machine learning, and
            artificial intelligence, learning by building. Curious about space and
            exploration, I treat every project as a new discovery.
          </p>

          <div
            className="rise mx-auto mt-7 flex w-full max-w-sm flex-col gap-3.5 sm:max-w-none sm:flex-row sm:justify-center lg:mx-0 lg:justify-start"
            style={{ "--d": "650ms" }}
          >
            {resumeHref && (
              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary group"
              >
                {resume.label || "Download resume"}
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
            )}
            <a href="#projects" className="btn btn-ghost group">
              See my projects
              <ArrowDownRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />
            </a>
          </div>

          <ul
            className="rise mt-8 flex flex-wrap justify-center gap-2.5 lg:justify-start"
            style={{ "--d": "800ms" }}
          >
            <li className="sticker !bg-lav-200">
              <BrainCircuit size={15} aria-hidden="true" />
              Applied AI
            </li>
            <li className="sticker !bg-mint">
              <Database size={15} aria-hidden="true" />
              Data analytics
            </li>
            <li className="sticker !bg-peach">
              <Workflow size={15} aria-hidden="true" />
              Machine learning
            </li>
          </ul>
        </div>
      </Container>
    </section>
  );
}
