import SectionHeading from "../common/SectionHeading";
import Container from "../common/Container";
import Reveal from "../common/Reveal";
import { site } from "../../data/portfolioData";
import useApi from "../../hooks/useApi";
import { optimizeImage } from "../../api/client";

const B = ({ children }) => (
  <b className="font-extrabold text-ink">{children}</b>
);

const highlights = [
  [
    "🎯",
    <>
      <B>Data Analytics:</B> <B>Python</B>, <B>SQL</B>, <B>NumPy</B>,{" "}
      <B>pandas</B> and <B>Matplotlib</B> for data cleaning, exploratory
      analysis, visualization and extracting actionable insights.
    </>,
  ],
  [
    "🧠",
    <>
      <B>Machine Learning:</B> <B>scikit-learn</B>, <B>feature engineering</B>,{" "}
      <B>model evaluation</B>, <B>deep learning</B> and{" "}
      <B>time-series forecasting</B> to build predictive solutions.
    </>,
  ],
  [
    "⚡",
    <>
      <B>Deep Learning:</B> <B>PyTorch</B>, <B>neural networks</B>, <B>LSTMs</B>{" "}
      and <B>sequence modeling</B> for learning complex patterns and solving
      real-world problems.
    </>,
  ],
  [
    "🤖",
    <>
      <B>Generative AI &amp; Agentic AI:</B> <B>LLMs</B>, <B>RAG pipelines</B>,{" "}
      <B>vector databases</B>, <B>embeddings</B> and <B>AI agents</B> to develop
      context-aware intelligent applications.
    </>,
  ],
  [
    "🚀",
    <>
      <B>Backend &amp; MLOps:</B> <B>FastAPI</B>, <B>REST APIs</B>,{" "}
      <B>Docker</B>, <B>Git/GitHub</B> and <B>model deployment</B> to build,
      integrate and deploy production-ready AI solutions.
    </>,
  ],
];

// Pastel tile behind each highlight's emoji.
const tileTints = ["bg-lav-200", "bg-peach", "bg-mint", "bg-blush", "bg-sky"];

// Python code displayed in the editor card.
const kw = "text-lav-600";
const str = "text-[#FFB27A]";
const codeLines = [
  [
    0,
    <>
      <span className={kw}>class</span>{" "}
      <span className="text-mint-700">ArinSharma</span>:
    </>,
  ],
  [
    1,
    <>
      <span className={kw}>def</span>{" "}
      <span className="text-[#7CC4F0]">__init__</span>(self):
    </>,
  ],
  [
    2,
    <>
      <span className="text-ink-mute">self.</span>
      <span className="text-ink">focus</span> ={" "}
      <span className={str}>"Research & Development"</span>
    </>,
  ],
  [
    2,
    <>
      <span className="text-ink-mute">self.</span>
      <span className="text-ink">mindset</span> ={" "}
      <span className={str}>"Learn by building"</span>
    </>,
  ],
  [
    2,
    <>
      <span className="text-ink-mute">self.</span>
      <span className="text-ink">passion</span> ={" "}
      <span className={str}>"Solving real problems"</span>
    </>,
  ],
  [
    2,
    <>
      <span className="text-ink-mute">self.</span>
      <span className="text-ink">belief</span> ={" "}
      <span className={str}>"Always curious"</span>
    </>,
  ],
  [
    2,
    <>
      <span className="text-ink-mute">self.</span>
      <span className="text-ink">status</span> ={" "}
      <span className={str}>"Always exploring"</span>
    </>,
  ],
  [
    1,
    <>
      <span className={kw}>return</span>{" "}
      <span className="text-mint-700">keep_learning</span>()
      <span className="caret ml-0.5 text-lav-600">▍</span>
    </>,
  ],
];

const indent = ["pl-0", "pl-[1em]", "pl-[2em]"];

function CodeCard() {
  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border-2 border-ink bg-paper shadow-pop-lav">
      {/* Window header */}
      <div
        className="flex items-center gap-2 border-b-2 border-ink bg-peach-100 px-4 py-2.5"
        aria-hidden="true"
      >
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-blush-400" />
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-peach-400" />
        <span className="h-3 w-3 rounded-full border-2 border-ink bg-mint-500" />
        <span className="ml-2 font-mono text-xs text-ink-soft">profile.py</span>
      </div>

      {/* Python code. The font size follows the card's own width (cqw), so every line fits at any screen size and the card never scrolls. */}
      <div className="[container-type:inline-size]">
        <div
          className="space-y-0.5 px-[1em] py-[1em] font-mono leading-[1.9] [font-size:clamp(9px,3.3cqw,14px)]"
          role="img"
          aria-label="Python profile describing Arin Sharma"
        >
          {codeLines.map(([level, line], i) => (
            <p
              key={i}
              className="type-line whitespace-pre"
              style={{ "--d": `${350 + i * 230}ms` }}
            >
              <span className="mr-[0.6em] inline-block w-[1.2em] text-right text-ink-mute">
                {i + 1}
              </span>

              <span className={`inline-block ${indent[level]}`}>{line}</span>
            </p>
          ))}
        </div>
      </div>

      {/* Bottom status */}
      <div className="flex items-center justify-end border-t-2 border-ink bg-mint-100 px-4 py-2 font-mono text-[10px] font-medium text-mint-700 sm:text-xs">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-mint-500" />
          Always learning
        </span>
      </div>
    </div>
  );
}

// The photo comes from the admin page (Profile tab). Until one is uploaded, or if the API
// is unreachable, the bundled photo is used.
const DEFAULT_PHOTO = "/assets/profile.png";

function ProfileCard() {
  const { data, loading } = useApi("/api/profile");
  const photo = data?.image_url ? optimizeImage(data.image_url, 320) : DEFAULT_PHOTO;

  return (
    <div className="flex items-center gap-4 rounded-2xl border-2 border-ink bg-paper p-3 shadow-pop sm:gap-5 sm:p-4">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-lav-200 sm:h-28 sm:w-28">
        {!loading && (
          <img
            src={photo}
            alt={`Portrait of ${site.name}`}
            width="400"
            height="400"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="min-w-0">
        <p className="font-display text-xl font-semibold leading-tight text-ink sm:text-2xl">
          {site.name}
        </p>
        <p className="mt-1 text-sm font-semibold text-lav-600">
          Data Science & AI
        </p>
        <p className="mt-2 inline-flex items-center gap-2 font-mono text-[11px] text-mint-700 sm:text-xs">
          <span className="h-2 w-2 rounded-full bg-mint-500" aria-hidden="true" />
          Open to opportunities
        </p>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section
      id="about"
      className="page-section surface-a isolate overflow-hidden"
    >
      <Container>
        <SectionHeading
          eyebrow="A little about me"
          title={
            <>
              About <span className="text-gradient">me.</span>
            </>
          }
        />

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:gap-12">
          {/* Profile + code card */}
          <Reveal className="mx-auto w-full max-w-md space-y-6 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:mx-0 lg:max-w-none">
            <ProfileCard />
            <CodeCard />
          </Reveal>

          {/* Skill highlights */}
          <div className="min-w-0">
            <ul className="space-y-3 sm:space-y-4">
              {highlights.map(([emoji, content], i) => (
                <Reveal as="li" key={i} delay={Math.min(i, 5) * 60}>
                  <div className="card-hover flex gap-3 rounded-2xl border-2 border-ink/15 bg-paper p-3.5 text-sm leading-6 text-ink-soft shadow-soft hover:border-ink sm:gap-4 sm:p-4 sm:text-[15px] sm:leading-7">
                    <span
                      className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink text-lg ${tileTints[i % tileTints.length]}`}
                      aria-hidden="true"
                    >
                      {emoji}
                    </span>

                    <p className="min-w-0">{content}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}