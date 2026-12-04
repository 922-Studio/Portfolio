'use client';

import {useTranslations} from 'next-intl';
import Image from 'next/image';
import {useCallback, useEffect, useRef, useState} from 'react';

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

function ScrollableQuote({text, label}: {text: string; label: string}) {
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
          ? {tabIndex: 0, role: 'region', 'aria-label': label}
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

export function TestimonialsSection() {
  const t = useTranslations('testimonials');

  return (
    <section id="testimonials" className="px-6 py-20">
      <h2 className="text-center font-heading text-3xl font-bold sm:text-4xl">
        {t('heading')}
      </h2>
      <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2">
        {TESTIMONIALS.map((item) => (
          <div
            key={item.key}
            className="flex flex-col rounded-xl border border-border bg-surface p-6 sm:p-8"
          >
            <ScrollableQuote
              text={t(`${item.key}.quote`)}
              label={t('scrollLabel', {name: t(`${item.key}.name`)})}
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
    </section>
  );
}
