import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import useActiveSection from "../../hooks/useActiveSection";

const links = [
  ["About", "about"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Contact", "contact"],
];

const sectionIds = ["home", ...links.map(([, id]) => id)];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(sectionIds);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 16);

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => e.matches && setOpen(false);

    mq.addEventListener("change", onChange);

    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (e) => e.key === "Escape" && setOpen(false);

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      {/* Floating pill. Transparent at the very top, a sticker-style bar once you scroll. */}
      <div
        className={`mx-auto max-w-5xl overflow-hidden rounded-[1.75rem] border-2 transition-[background-color,box-shadow,border-color] duration-300 ${
          open || scrolled
            ? "border-ink bg-paper/95 shadow-pop-lav backdrop-blur"
            : "border-transparent bg-transparent"
        }`}
      >
        <nav
          className="flex h-14 items-center justify-between px-2.5 sm:px-3 md:h-16"
          aria-label="Main"
        >
          {/* Chibi logo */}
          <a
            href="#home"
            aria-label="Arin Sharma, back to top"
            className="group flex items-center gap-2.5 rounded-full pr-2"
          >
            <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-ink bg-lav-200 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
              <img
                src="/assets/avatar.png"
                alt=""
                width="40"
                height="40"
                className="h-full w-full object-cover"
              />
            </span>

            <span className={`font-display text-base font-semibold tracking-tight ${open || scrolled ? "text-ink" : "text-cream"}`}>
              Arin <span className={open || scrolled ? "text-lav-600" : "text-lav"}>Sharma</span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 md:flex">
            {links.map(([label, id]) => {
              const isActive = active === id;

              return (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition ${
                    isActive
                      ? "border-ink bg-lav-200 text-ink"
                      : open || scrolled
                      ? "border-transparent text-ink-soft hover:bg-peach-100 hover:text-ink"
                      : "border-transparent text-[#E8E3F7] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {label}
                </a>
              );
            })}

            <a
              href="#contact"
              className="btn btn-primary group ml-2 !min-h-0 !px-4 !py-2 text-sm"
            >
              Let’s talk
              <ArrowRight
                size={14}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper transition active:scale-95 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        {/* Mobile Navigation */}
        <div
          id="mobile-nav"
          className={`grid transition-[grid-template-rows] duration-300 ease-out md:hidden ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="max-h-[calc(100dvh_-_var(--header-h))] overflow-y-auto px-3 pb-4 pt-1">
              {links.map(([label, id]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  aria-current={active === id ? "true" : undefined}
                  className={`mb-1 block rounded-2xl px-4 py-3.5 text-base font-bold ${
                    active === id ? "bg-lav-200 text-ink" : "text-ink-soft active:bg-peach-100"
                  }`}
                >
                  {label}
                </a>
              ))}

              <a
                href="#contact"
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="btn btn-primary mt-3 w-full"
              >
                Let’s talk <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
