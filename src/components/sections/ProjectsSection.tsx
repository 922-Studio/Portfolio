'use client';

import {Bot, ChevronLeft, ChevronRight, Container, Gamepad2, GitMerge, LayoutDashboard, Library, ServerCog, Smartphone} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {useTranslations} from 'next-intl';
import Image from 'next/image';
import {useCallback, useEffect, useRef, useState} from 'react';

const TAG_DOCS: Record<string, string> = {
  Shopware: 'https://docs.shopware.com',
  PHP: 'https://www.php.net/docs.php',
  'all-inkl': 'https://all-inkl.com/info/',
  WordPress: 'https://developer.wordpress.org',
  HTML: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
  JavaScript: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
  React: 'https://react.dev',
  'Node.js': 'https://nodejs.org/en/docs',
  Docker: 'https://docs.docker.com',
  'GitHub Actions': 'https://docs.github.com/en/actions',
  Traefik: 'https://doc.traefik.io/traefik/',
  Prometheus: 'https://prometheus.io/docs/',
  Grafana: 'https://grafana.com/docs/grafana/latest/',
  Cloudflare: 'https://developers.cloudflare.com',
  Tailscale: 'https://tailscale.com/kb',
  MkDocs: 'https://www.mkdocs.org',
  PostgreSQL: 'https://www.postgresql.org/docs/',
  FastAPI: 'https://fastapi.tiangolo.com',
  Celery: 'https://docs.celeryq.dev',
  TypeScript: 'https://www.typescriptlang.org/docs/',
  'Next.js': 'https://nextjs.org/docs',
  Prisma: 'https://www.prisma.io/docs',
  Playwright: 'https://playwright.dev/docs/intro',
  Directus: 'https://directus.io/docs/',
  Flutter: 'https://docs.flutter.dev',
  Python: 'https://docs.python.org/3/',
  Gemini: 'https://ai.google.dev/gemini-api/docs',
  MCP: 'https://modelcontextprotocol.io',
  'Claude Code': 'https://code.claude.com/docs/en/overview',
  Astro: 'https://docs.astro.build',
  Fastify: 'https://fastify.dev/docs/latest/',
  Dart: 'https://dart.dev/guides',
  tomedo: 'https://tomedo.de',
  macOS: 'https://www.apple.com/macos/',
  'Proxmox VE': 'https://pve.proxmox.com/pve-docs/',
  'Windows Server': 'https://learn.microsoft.com/en-us/windows-server/',
  UniFi: 'https://www.ui.com',
  'Synology DSM': 'https://www.synology.com/en-global/dsm',
  NUT: 'https://networkupstools.org',
};

type Project = {
  key: string;
  tags: string[];
  image?: string;
  /** The image is a diagram: alt text comes from `projects.<key>.image_alt` and the SVG is served as is. */
  diagram?: boolean;
  icon?: LucideIcon;
  liveUrl?: string;
  repoUrl?: string;
  /** Built AI-natively with Claude Code: renders the "Built with Claude Code" badge. */
  agentBuilt?: boolean;
};

// Card images live in public/images/projects/. A card without `image` renders its `icon` instead,
// so enabling a screenshot is a one-field change.
const PROJECTS: Project[] = [
  {
    key: 'agent_harness',
    icon: Bot,
    image: '/images/projects/diagram-orchestrator.svg',
    diagram: true,
    tags: ['Claude Code', 'Python', 'MCP'],
    agentBuilt: true,
  },
  {
    key: 'homelab',
    icon: Container,
    image: '/images/projects/diagram-homelab.svg',
    diagram: true,
    tags: ['Docker', 'Traefik', 'Cloudflare', 'Tailscale', 'Prometheus', 'Grafana'],
    agentBuilt: true,
  },
  {
    key: 'nodewar',
    icon: Gamepad2,
    image: '/images/projects/nodewar.webp',
    liveUrl: 'https://nodewar.922-studio.com',
    tags: ['TypeScript', 'Fastify', 'PostgreSQL', 'Playwright'],
    agentBuilt: true,
  },
  {
    key: 'workflows',
    icon: GitMerge,
    image: '/images/projects/diagram-workflows.svg',
    diagram: true,
    tags: ['GitHub Actions', 'Python', 'Gemini', 'MCP'],
    repoUrl: 'https://github.com/922-Studio/workflows',
    agentBuilt: true,
  },
  {
    key: 'home_ecosystem',
    icon: LayoutDashboard,
    image: '/images/projects/homeui.webp',
    tags: ['FastAPI', 'PostgreSQL', 'React', 'TypeScript'],
    agentBuilt: true,
  },
  {
    key: 'samhain_app',
    icon: Smartphone,
    image: '/images/projects/samhain-app.webp',
    tags: ['Flutter', 'Dart', 'Directus'],
    liveUrl: 'https://play.google.com/store/apps/details?id=de.samhainverlag.krimidinner',
    agentBuilt: true,
  },
  {
    key: 'samhain_platform',
    icon: Library,
    image: '/images/projects/samhain-content.webp',
    tags: ['Directus', 'Node.js', 'Cloudflare', 'Flutter'],
    agentBuilt: true,
  },
  {
    key: 'samhain',
    image: '/images/projects/samhain-website.webp',
    tags: ['Astro', 'TypeScript', 'Cloudflare'],
    liveUrl: 'https://samhain-verlag.de',
    agentBuilt: true,
  },
  {
    key: 'krimispiele',
    image: '/images/projects/krimispiel.png',
    tags: ['Shopware', 'PHP'],
    liveUrl: 'https://krimispiele.com',
  },
  {
    key: 'krimidinnerverzeichnis',
    image: '/images/projects/krimidinnerverzeichnis.png',
    tags: ['HTML', 'JavaScript'],
    liveUrl: 'https://krimidinnerverzeichnis.de',
  },
  {
    key: 'praxis_it',
    icon: ServerCog,
    tags: ['tomedo', 'macOS', 'Windows Server', 'Proxmox VE', 'UniFi', 'Synology DSM', 'NUT'],
  },
];

const CARD_WIDTH_SM = 280; // mobile
const CARD_WIDTH_LG = 320; // sm+
const GAP = 24; // gap-6
const AUTOSCROLL_MS = 4000; // idle time between automatic steps
/** Autoscroll stays off this long after the LAST manual input (wheel, touch, drag, arrow, key, focus). */
export const AUTOSCROLL_RESUME_MS = 5000;

function isKeyboardFocus(el: Element) {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true; // no :focus-visible support: treat as keyboard focus (safe: pauses)
  }
}

function CardBody({project, title, desc, imageAlt, agentBuiltLabel}: {project: Project; title: string; desc: string; imageAlt: string; agentBuiltLabel: string}) {
  const Icon = project.icon;
  const inner = (
    <>
      <div className="relative aspect-video bg-surface-hover">
        {project.image ? (
          <Image src={project.image} alt={project.diagram ? imageAlt : title} fill sizes="(min-width: 640px) 320px, 280px" className="object-cover" unoptimized={project.diagram} />
        ) : (
          Icon && (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-from/20 to-accent-to/20 text-accent-from">
              <Icon className="h-14 w-14" aria-hidden="true" />
            </div>
          )
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-heading text-lg font-semibold">{title}</h3>
        <p className="text-sm text-text-secondary">{desc}</p>
        {project.agentBuilt && (
          <p className="mt-auto flex items-center gap-1.5 pt-1 text-xs text-text-muted">
            <Bot className="h-3.5 w-3.5 text-accent-from" aria-hidden="true" />
            {agentBuiltLabel}
          </p>
        )}
      </div>
    </>
  );
  if (!project.liveUrl) return <div className="flex flex-1 flex-col">{inner}</div>;
  return (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="flex flex-1 flex-col">
      {inner}
    </a>
  );
}

export function ProjectsSection() {
  const t = useTranslations('projects');
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(PROJECTS.length);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [paused, setPaused] = useState(false); // tab hidden
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manual, setManual] = useState(false); // within the quiet period after manual input
  const [reducedMotion, setReducedMotion] = useState(false);
  const manualTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [cardWidth, setCardWidth] = useState(CARD_WIDTH_LG);
  const touchStartX = useRef(0);

  const totalSlides = PROJECTS.length;
  const slides = [...PROJECTS, ...PROJECTS, ...PROJECTS];
  const step = cardWidth + GAP;

  // Measure container width + determine card size
  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
      setCardWidth(window.innerWidth < 640 ? CARD_WIDTH_SM : CARD_WIDTH_LG);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Center the current card in the viewport
  const offset = (containerWidth - cardWidth) / 2 - currentIndex * step;

  // Any manual input (re)starts the quiet period; autoscroll resumes AUTOSCROLL_RESUME_MS after the last one.
  const markManual = useCallback(() => {
    setManual(true);
    if (manualTimer.current) clearTimeout(manualTimer.current);
    manualTimer.current = setTimeout(() => setManual(false), AUTOSCROLL_RESUME_MS);
  }, []);

  useEffect(() => () => {
    if (manualTimer.current) clearTimeout(manualTimer.current);
  }, []);

  // No autoscroll at all when the user prefers reduced motion
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const goNext = useCallback(() => {
    setTransitionEnabled(true);
    setCurrentIndex((prev) => prev + 1);
  }, []);

  const goPrev = useCallback(() => {
    setTransitionEnabled(true);
    setCurrentIndex((prev) => prev - 1);
  }, []);

  // After transition ends, snap back to middle set if needed
  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent) => {
      if (e.propertyName !== 'transform') return;
      if (currentIndex >= totalSlides * 2) {
        setTransitionEnabled(false);
        setCurrentIndex((prev) => prev - totalSlides);
      } else if (currentIndex < totalSlides) {
        setTransitionEnabled(false);
        setCurrentIndex((prev) => prev + totalSlides);
      }
    },
    [currentIndex, totalSlides],
  );

  // Pause when tab is hidden to prevent index drifting while transitions can't fire
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setPaused(true);
      } else {
        // Normalize index back to middle set before resuming
        setTransitionEnabled(false);
        setCurrentIndex((prev) => {
          const normalized = ((prev - totalSlides) % totalSlides + totalSlides) % totalSlides + totalSlides;
          return normalized;
        });
        setPaused(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [totalSlides]);

  // Auto-advance: only while idle (not hidden, hovered, focused, in the quiet period or reduced motion)
  const autoscrollOn = !(paused || hovered || focused || manual || reducedMotion);
  useEffect(() => {
    if (!autoscrollOn) return;
    const interval = setInterval(goNext, AUTOSCROLL_MS);
    return () => clearInterval(interval);
  }, [autoscrollOn, goNext]);

  const manualPrev = () => {
    markManual();
    goPrev();
  };
  const manualNext = () => {
    markManual();
    goNext();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    markManual();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext();
      else goPrev();
    }
    markManual();
  };

  return (
    <section
      id="projects"
      className="px-6 py-20 sm:px-20"
      onKeyDown={markManual}
      onFocus={(e) => {
        // Only keyboard focus holds the pause: a mouse click also focuses the arrow or link and would never release it
        if (isKeyboardFocus(e.target)) setFocused(true);
        markManual();
      }}
      onBlur={() => {
        setFocused(false);
        markManual();
      }}
    >
      <h2 className="text-center font-heading text-3xl font-bold sm:text-4xl">
        {t('heading')}
      </h2>

      <div
        className="relative mx-auto mt-12 max-w-5xl"
      >
        {/* Carousel viewport */}
        <div ref={containerRef} className="overflow-hidden py-2" onWheel={markManual} onPointerDown={markManual}>
          <div
            className={`flex gap-6 ${transitionEnabled ? 'transition-transform duration-500 ease-in-out' : ''}`}
            style={{transform: `translateX(${offset}px)`}}
            onTransitionEnd={handleTransitionEnd}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {slides.map((project, i) => (
              <div
                key={`${project.key}-${i}`}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                className="flex flex-shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all duration-300 hover:border-accent-from/40 hover:shadow-md hover:shadow-accent-from/10"
                style={{width: `${cardWidth}px`}}
              >
                <CardBody
                  project={project}
                  title={t(`${project.key}.title`)}
                  desc={t(`${project.key}.desc`)}
                  imageAlt={project.diagram ? t(`${project.key}.image_alt`) : ''}
                  agentBuiltLabel={t('agent_built')}
                />
                {/* Links row */}
                <div className="flex items-center gap-3 border-t border-border px-5 py-2">
                  <div className="flex flex-1 flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      TAG_DOCS[tag] ? (
                        <a
                          key={tag}
                          href={TAG_DOCS[tag]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-accent-from/15 px-2.5 py-0.5 text-xs text-accent-from transition hover:bg-accent-from/30"
                        >
                          {tag}
                        </a>
                      ) : (
                        <span key={tag} className="rounded-full bg-accent-from/15 px-2.5 py-0.5 text-xs text-accent-from">
                          {tag}
                        </span>
                      )
                    ))}
                  </div>
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 text-text-secondary transition hover:text-accent-from"
                      title="GitHub"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Arrows: beside the carousel on sm+, below it on mobile so they never cover card text. */}
        <div className="mt-4 flex justify-center gap-4 sm:contents">
          <button
            onClick={manualPrev}
            aria-label="Previous project"
            className="rounded-full border border-border bg-surface/80 p-2 opacity-70 backdrop-blur-sm transition hover:bg-surface/70 hover:opacity-100 sm:absolute sm:-left-14 sm:top-1/2 sm:z-10 sm:-translate-y-1/2 sm:bg-surface/40 sm:opacity-50 "
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={manualNext}
            aria-label="Next project"
            className="rounded-full border border-border bg-surface/80 p-2 opacity-70 backdrop-blur-sm transition hover:bg-surface/70 hover:opacity-100 sm:absolute sm:-right-14 sm:top-1/2 sm:z-10 sm:-translate-y-1/2 sm:bg-surface/40 sm:opacity-50 "
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
