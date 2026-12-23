'use client';

import {ChevronLeft, ChevronRight} from 'lucide-react';
import {useTranslations} from 'next-intl';
import Image from 'next/image';
import {useCallback, useEffect, useRef, useState} from 'react';
import {useAutoAdvance} from '@/hooks/useAutoAdvance';

const TESTIMONIALS = [
  {
    key: 'soenke',
    image: '/images/testimonials/soenke.webp',
  },
  {
    key: 'eva',
    image: '/images/testimonials/eva.webp',
  },
];

function ScrollableQuote({text, label, active}: {text: string; label: string; active: boolean}) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setOverflow(el.scrollHeight > el.clientHeight + 1);
    setAtStart(el.scrollTop <= 1);
    setAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 1);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const paragraphs = text.split(/\n\s*\n/);
  const last = paragraphs.length - 1;

  return (
    <div className="relative flex-1">
      <div
        ref={ref}
        onScroll={update}
        {...(overflow
          ? {tabIndex: active ? 0 : -1, role: 'region', 'aria-label': label}
          : {})}
        data-scrollable={overflow ? 'true' : 'false'}
        className="max-h-[16.2rem] sm:max-h-[14.4rem] overflow-y-auto overscroll-contain rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-from"
      >
        <blockquote className="space-y-4 text-base leading-relaxed text-text-secondary sm:text-lg">
          {paragraphs.map((para, i) => (
            <p key={i}>
              {i === 0 && <>&ldquo;</>}
              {para}
              {i === last && <>&rdquo;</>}
            </p>
          ))}
        </blockquote>
      </div>
      <div
        aria-hidden="true"
        data-fade="top"
        className={`pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-surface to-transparent transition-opacity motion-reduce:transition-none ${
          overflow && !atStart ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        aria-hidden="true"
        data-fade="bottom"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[70px] bg-gradient-to-t from-surface to-transparent transition-opacity motion-reduce:transition-none ${
          overflow && !atEnd ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

/** Idle time before the carousel moves to the next testimonial on its own. */
export const TESTIMONIAL_AUTOROTATE_MS = 15000;

const SWIPE_THRESHOLD = 50; // same as the projects carousel
const ARROW_CLASS =
  'z-10 rounded-full border border-border bg-surface/80 p-2 opacity-70 backdrop-blur-sm transition hover:bg-surface/70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-from aria-disabled:cursor-not-allowed aria-disabled:opacity-30 aria-disabled:hover:bg-surface/80 aria-disabled:hover:opacity-30 sm:absolute sm:top-1/2 sm:-translate-y-1/2 sm:bg-surface/40 sm:opacity-50 sm:aria-disabled:opacity-20';

type Metrics = {viewport: number; card: number; gap: number; inset: number};

export function TestimonialsSection() {
  const t = useTranslations('testimonials');
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [autoAdvanceEnabled, setAutoAdvanceEnabled] = useState(true);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const touch = useRef({x: 0, y: 0});
  const rootRef = useRef<HTMLDivElement>(null);

  const total = TESTIMONIALS.length;
  const last = total - 1;

  // Card width and gap come from CSS; the translate math only measures them.
  useEffect(() => {
    const measure = () => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      const first = track?.firstElementChild as HTMLElement | null;
      if (!viewport || !track || !first) return;
      setMetrics({
        viewport: viewport.clientWidth,
        card: first.offsetWidth,
        gap: parseFloat(getComputedStyle(track).columnGap) || 0,
        inset: track.offsetLeft,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Bounded: slide i starts at the left inset; the last position is end-aligned so no empty space shows.
  let offset = 0;
  if (metrics) {
    const trackWidth = total * metrics.card + (total - 1) * metrics.gap;
    const min = Math.min(0, metrics.viewport - 2 * metrics.inset - trackWidth);
    offset = Math.max(min, -index * (metrics.card + metrics.gap));
  }

  const goNext = useCallback(() => setIndex((i) => Math.min(last, i + 1)), [last]);
  const goPrev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  // Automatic rotation wraps from the last slide back to the first; the arrows stay bounded for manual use.
  const autoNext = useCallback(() => setIndex((i) => (i >= last ? 0 : i + 1)), [last]);
  useAutoAdvance(rootRef, autoNext, TESTIMONIAL_AUTOROTATE_MS, autoAdvanceEnabled);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touch.current = {x: e.touches[0].clientX, y: e.touches[0].clientY};
  };

  // Only a mostly horizontal swipe moves the carousel; vertical drags scroll the quote or the page.
  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = touch.current.x - e.changedTouches[0].clientX;
    const dy = touch.current.y - e.changedTouches[0].clientY;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) goNext();
      else goPrev();
    }
  };

  return (
    <section id="testimonials" className="px-6 py-20 sm:px-20">
      <h2 className="text-center font-heading text-3xl font-bold sm:text-4xl">
        {t('heading')}
      </h2>
      <div ref={rootRef} className="relative mt-12 -mx-6 max-w-5xl sm:mx-auto">
        <button
          type="button"
          aria-pressed={autoAdvanceEnabled}
          className="mx-auto mb-4 block rounded-md border border-border px-3 py-1 text-sm aria-pressed:bg-accent-from/15"
          onClick={() => setAutoAdvanceEnabled((enabled) => !enabled)}
        >
          {t('autoAdvance')}
        </button>
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={t('carouselLabel')}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-from"
        >
          <div
            ref={viewportRef}
            className="overflow-hidden py-2 [touch-action:pan-y]"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              ref={trackRef}
              data-index={index}
              className={`ml-4 flex w-auto gap-4 transition-transform duration-500 ease-in-out motion-reduce:transition-none sm:ml-0 sm:gap-6 ${metrics ? '' : 'transition-none'}`}
              style={{transform: `translateX(${offset}px)`}}
            >
              {TESTIMONIALS.map((item, i) => (
                <div
                  key={item.key}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={t('slideLabel', {current: i + 1, total})}
                  data-active={i === index ? 'true' : 'false'}
                  className="flex w-[calc(100%-2rem)] flex-shrink-0 flex-col rounded-xl border border-border bg-surface p-5 sm:w-[min(600px,calc(100%-48px))] sm:p-8"
                >
                  <ScrollableQuote
                    text={t(`${item.key}.quote`)}
                    label={t('scrollLabel', {name: t(`${item.key}.name`)})}
                    active={i === index}
                  />
                  <div className="mt-6 flex items-center gap-4">
                    <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={item.image}
                        alt={t(`${item.key}.name`)}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-heading font-semibold">
                        {t(`${item.key}.name`)}
                      </p>
                      <p className="text-sm text-text-secondary">
                        {t(`${item.key}.role`)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Arrows: beside the carousel on sm+, below it on mobile so they never cover quote text. */}
        <div className="mt-4 flex justify-center gap-4 sm:contents">
          <button
            type="button"
            onClick={goPrev}
            data-carousel-arrow="previous"
            aria-label={t('previous')}
            aria-disabled={index === 0}
            className={`${ARROW_CLASS} sm:-left-14`}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            data-carousel-arrow="next"
            aria-label={t('next')}
            aria-disabled={index === last}
            className={`${ARROW_CLASS} sm:-right-14`}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
