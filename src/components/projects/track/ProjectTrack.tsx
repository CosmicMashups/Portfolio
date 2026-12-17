import { useRef, useSyncExternalStore } from "react";
import { useGSAP } from "@gsap/react";
import { Link } from "react-router-dom";
import { PROJECTS, type ProjectEntry } from "@/config/projects.registry";
import { TRACK_CHAPTERS, TRACK_ORDER } from "@/config/projectTrack";
import { projectLogoSrc } from "@/config/projectLogos";
import { researchPaperUrl } from "@/config/researchPapers";
import { usePerformanceTier } from "@/app/providers/PerformanceTierProvider";
import { useLenis } from "@/app/providers/lenisContext";
import { gsap, ScrollTrigger } from "@/lib/motion/gsapScroll";
import { IntroPanel } from "./IntroPanel";
import { ShotViewerProvider } from "./ShotViewer";
import { useShotViewer } from "./shotViewerContext";
import {
  MetricFrame,
  PlaceholderFrame,
  ShotFrame,
  type MetricRow,
} from "./TrackFrames";
import "./projectTrack.css";

const WIDE_QUERY = "(min-width: 900px)";

function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(WIDE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const wideSnapshot = () => window.matchMedia(WIDE_QUERY).matches;
const wideServer = () => false;

function splitTitle(title: string): { base: string; accent: string } {
  const m = /^(.*?)(\.[a-z]+)$/i.exec(title);
  return m ? { base: m[1], accent: m[2] } : { base: title, accent: "" };
}

function metricRows(
  project: ProjectEntry,
  labels: string[] | undefined,
): MetricRow[] {
  if (!labels) return [];
  const rows: MetricRow[] = [];
  for (const label of labels.slice(0, 2)) {
    const found = project.metrics?.find((m) => m.label === label);
    if (found)
      rows.push({
        label: found.label,
        value: found.value,
        suffix: found.suffix,
      });
  }
  return rows;
}

function Chapter({ project, index }: { project: ProjectEntry; index: number }) {
  const openViewer = useShotViewer();
  const cfg = TRACK_CHAPTERS[project.id];
  if (!cfg) return null;
  const { base, accent } = splitTitle(project.title);
  const rows = metricRows(project, cfg.metricLabels);
  const paper = researchPaperUrl(project.id);
  const logo = projectLogoSrc(project.id);
  const stack = project.stack
    .slice(0, 3)
    .map((s) => s.name)
    .join(" / ");
  const lead = cfg.lead;
  const [a, b] = cfg.support;
  const gallery = [lead, a, b].filter((x): x is NonNullable<typeof x> =>
    Boolean(x),
  );
  const opener = (shot: typeof lead) => (origin: HTMLElement) => {
    if (!shot) return;
    openViewer({
      shots: gallery,
      index: gallery.indexOf(shot),
      title: project.title,
      logo,
      origin,
    });
  };

  return (
    <section
      id={project.id}
      data-project={project.id}
      data-chapter={index}
      data-lead={lead?.kind ?? "desk"}
      className="pt-chapter"
      aria-label={project.title}
    >
      <div className="pt-slot pt-slot--title">
        <div className="pt-id" data-reveal-text>
          {logo ? (
            <img
              className="pt-logo"
              src={logo}
              alt=""
              width={36}
              height={36}
              draggable={false}
            />
          ) : null}
        </div>
        <h3 className="pt-title" data-reveal-text>
          {base}
          {accent ? <em>{accent}</em> : null}
        </h3>
        <p className="pt-brief" data-reveal-text>
          {cfg.brief}
        </p>
        <p className="pt-stack-line" data-reveal-text>
          {stack}
        </p>
        <div className="pt-links" data-reveal-text>
          <Link
            to={`/projects/${project.slug}`}
            className="pt-link"
            data-cursor="link"
          >
            Full case study
          </Link>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="pt-link pt-link--quiet"
            >
              {project.liveLabel ?? "Live"}
            </a>
          ) : null}
          {paper ? (
            <a
              href={paper}
              target="_blank"
              rel="noreferrer"
              download
              className="pt-link pt-link--quiet"
            >
              Paper
            </a>
          ) : null}
        </div>
        {rows.length > 0 ? (
          <div className="pt-metric-wrap" data-reveal-text>
            <MetricFrame rows={rows} />
          </div>
        ) : null}
      </div>

      <div className="pt-slot pt-slot--lead">
        {lead ? (
          <ShotFrame
            shot={lead}
            alt={`${project.title}: ${lead.caption}`}
            onOpen={opener(lead)}
          />
        ) : (
          <PlaceholderFrame title={base + accent} />
        )}
      </div>

      {a ? (
        <div className="pt-slot pt-slot--a" data-speed="40">
          <ShotFrame
            shot={a}
            alt={`${project.title}: ${a.caption}`}
            onOpen={opener(a)}
          />
        </div>
      ) : null}
      {b ? (
        <div className="pt-slot pt-slot--b" data-speed="70">
          <ShotFrame
            shot={b}
            alt={`${project.title}: ${b.caption}`}
            onOpen={opener(b)}
          />
        </div>
      ) : null}
    </section>
  );
}

/**
 * Pinned horizontal storytelling track: one chapter per project, thin device
 * frames, vertical scroll drives a sideways pass. Below 900px, on reduced
 * motion or a low performance tier it renders as a plain vertical stack.
 */
export function ProjectTrack() {
  const { lowTier } = usePerformanceTier();
  const lenis = useLenis();
  const wide = useSyncExternalStore(subscribeWide, wideSnapshot, wideServer);
  const pinned = wide && !lowTier;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const pickRef = useRef<(id: string) => void>(() => {});

  const chapters = TRACK_ORDER.map((id) =>
    PROJECTS.find((p) => p.id === id),
  ).filter((p): p is ProjectEntry => Boolean(p && TRACK_CHAPTERS[p.id]));

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      if (!pinned) {
        pickRef.current = (id) =>
          document
            .getElementById(id)
            ?.scrollIntoView({
              behavior: lowTier ? "auto" : "smooth",
              block: "start",
            });
        if (lowTier) return;
        ScrollTrigger.batch(root.querySelectorAll(".pt-slot, .pt-intro-copy"), {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: 28 },
              {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: "power2.out",
                overwrite: true,
              },
            ),
        });
        return;
      }

      const stage = stageRef.current;
      const track = trackRef.current;
      if (!stage || !track) return;

      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const chapterEls = Array.from(
        track.querySelectorAll<HTMLElement>(".pt-chapter"),
      );
      let current = -1;

      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          pin: true,
          scrub: 0.6,
          start: "top top",
          end: () => `+=${dist()}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (fillRef.current)
              fillRef.current.style.transform = `scaleX(${self.progress})`;
            const x = self.progress * dist() + window.innerWidth * 0.45;
            let idx = 0;
            chapterEls.forEach((el, i) => {
              if (el.offsetLeft <= x) idx = i;
            });
            if (idx !== current && countRef.current) {
              current = idx;
              countRef.current.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(chapterEls.length).padStart(2, "0")}`;
            }
          },
        },
      });

      const scrollToX = (x: number, duration: number) => {
        const st = tween.scrollTrigger;
        if (!st) return;
        const ratio = Math.min(1, Math.max(0, x / (dist() || 1)));
        const y = st.start + ratio * (st.end - st.start);
        // Lenis owns the page scroll when it is running; driving window directly would be overwritten.
        if (lenis) {
          lenis.scrollTo(y, {
            duration,
            immediate: duration < 0.05,
            easing: (t: number) => 1 - Math.pow(1 - t, 5),
          });
          return;
        }
        gsap.to(window, {
          scrollTo: { y, autoKill: false },
          duration,
          ease: "power3.inOut",
          overwrite: "auto",
        });
      };
      pickRef.current = (id) => {
        const el = chapterEls.find((c) => c.dataset.project === id);
        if (el) scrollToX(el.offsetLeft, 1.4);
      };

      // Opening panel: logos burst outward from the title, then float, drift apart on scroll, and repel the cursor.
      const intro = track.querySelector<HTMLElement>(".pt-intro");
      if (intro) {
        const logos = Array.from(intro.querySelectorAll<HTMLElement>(".pt-b"));
        const introText = intro.querySelectorAll("[data-intro-text]");
        const reduceHover = window.matchMedia("(hover: none)").matches;
        gsap.set(introText, { opacity: 0, y: 26 });
        gsap.set(logos, { opacity: 0 });

        ScrollTrigger.create({
          trigger: stage,
          start: "top 80%",
          once: true,
          onEnter: () => {
            const box = intro.getBoundingClientRect();
            const cx = box.left + box.width / 2;
            const cy = box.top + box.height / 2;
            gsap.to(introText, {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.1,
              ease: "power3.out",
            });
            logos.forEach((el) => {
              const r = el.getBoundingClientRect();
              const dx = cx - r.left;
              const dy = cy - r.top;
              const delay = 0.15 + Math.min(1, Math.hypot(dx, dy) / 900) * 0.45;
              gsap.fromTo(
                el,
                {
                  x: dx,
                  y: dy,
                  scale: 0.1,
                  rotation: gsap.utils.random(-140, 140),
                  opacity: 0,
                },
                {
                  x: 0,
                  y: 0,
                  scale: 1,
                  rotation: 0,
                  opacity: 1,
                  duration: 1.5,
                  delay,
                  ease: "expo.out",
                },
              );
            });
          },
        });

        logos.forEach((el) => {
          const float = el.querySelector(".pt-b-float");
          const drift = el.querySelector(".pt-b-drift");
          const dx = Number(el.dataset.dx) || 0;
          const dy = Number(el.dataset.dy) || 0;
          if (float) {
            gsap.fromTo(
              float,
              { y: -7, rotation: -2 },
              {
                y: 7,
                rotation: 2,
                duration: gsap.utils.random(2.2, 3.8),
                delay: gsap.utils.random(0, 1.5),
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
              },
            );
          }
          if (drift) {
            gsap.fromTo(
              drift,
              { x: 0, y: 0, rotation: 0 },
              {
                x: dx * 240,
                y: dy * 150,
                rotation: dx * 28,
                ease: "none",
                scrollTrigger: {
                  trigger: intro,
                  containerAnimation: tween,
                  start: "left left",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          }
        });

        if (!reduceHover) {
          const setters = logos.map((el) => ({
            x: gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" }),
          }));
          const RADIUS = 190;
          const onMove = (e: MouseEvent) => {
            logos.forEach((el, i) => {
              const r = el.getBoundingClientRect();
              const vx = r.left - e.clientX;
              const vy = r.top - e.clientY;
              const d = Math.hypot(vx, vy);
              if (d < RADIUS && d > 0) {
                const push = (1 - d / RADIUS) * 46;
                setters[i].x((vx / d) * push);
                setters[i].y((vy / d) * push);
              } else {
                setters[i].x(0);
                setters[i].y(0);
              }
            });
          };
          const onLeave = () =>
            setters.forEach((s) => {
              s.x(0);
              s.y(0);
            });
          intro.addEventListener("mousemove", onMove);
          intro.addEventListener("mouseleave", onLeave);
        }

        intro.addEventListener("focusin", () => {
          stage.scrollLeft = 0;
          scrollToX(0, 0.01);
        });
      }

      chapterEls.forEach((ch) => {
        const texts = ch.querySelectorAll("[data-reveal-text]");
        const frames = ch.querySelectorAll("[data-reveal-frame]");
        gsap.set(texts, { opacity: 0, y: 26 });
        gsap.set(frames, { clipPath: "inset(0 0 100% 0)", y: 24 });
        ScrollTrigger.create({
          trigger: ch,
          containerAnimation: tween,
          start: "left 82%",
          once: true,
          onEnter: () => {
            gsap.to(texts, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.07,
              ease: "power3.out",
            });
            gsap.to(frames, {
              clipPath: "inset(0 0 0% 0)",
              y: 0,
              duration: 0.95,
              stagger: 0.12,
              ease: "power3.out",
              onComplete: () => {
                gsap.set(frames, { clearProps: "clipPath,transform" });
              },
            });
          },
        });

        ch.querySelectorAll<HTMLElement>("[data-speed]").forEach((el) => {
          const s = Number(el.dataset.speed) || 40;
          gsap.fromTo(
            el,
            { x: s },
            {
              x: -s,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });

        // A focused link inside an offscreen chapter would scroll the clipped stage sideways; move the page instead.
        ch.addEventListener("focusin", () => {
          stage.scrollLeft = 0;
          const st = tween.scrollTrigger;
          if (!st) return;
          const ratio = Math.min(
            1,
            Math.max(
              0,
              (ch.offsetLeft - window.innerWidth * 0.04) / (dist() || 1),
            ),
          );
          window.scrollTo({ top: st.start + ratio * (st.end - st.start) });
        });
      });
    },
    { scope: rootRef, dependencies: [pinned, lowTier, lenis] },
  );

  return (
    <ShotViewerProvider>
      <div ref={rootRef} className="pt-root" id="projects-grid">
        <a
          href="#projects-end"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--color-bg-base)] focus:px-3 focus:py-2 focus:text-sm"
        >
          Skip project track
        </a>
        <div ref={stageRef} className={pinned ? "pt-stage" : undefined}>
          <div ref={trackRef} className={pinned ? "pt-track" : "pt-stacked"}>
            <IntroPanel
              projects={chapters}
              onPick={(id) => pickRef.current(id)}
            />
            {chapters.map((project, i) => (
              <Chapter key={project.id} project={project} index={i} />
            ))}
          </div>
          {pinned ? (
            <div className="pt-progress" aria-hidden>
              <span
                ref={countRef}
              >{`01 / ${String(chapters.length).padStart(2, "0")}`}</span>
              <span className="pt-progress-line">
                <span ref={fillRef} className="pt-progress-fill" />
              </span>
            </div>
          ) : null}
        </div>
        <div id="projects-end" tabIndex={-1} />
      </div>
    </ShotViewerProvider>
  );
}
