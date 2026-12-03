'use client';

import {Link, usePathname} from '@/i18n/navigation';
import {useParams} from 'next/navigation';

const LOCALES = ['en', 'de'] as const;
const GROUP_LABEL = 'Language';

const segmentClass =
  'relative z-10 flex h-7 w-10 items-center justify-center rounded-full text-sm font-medium leading-none ' +
  'transition-colors duration-200 motion-reduce:transition-none ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-from';

export function LanguageSwitcher() {
  const params = useParams();
  const currentLocale = params.locale as string;
  const pathname = usePathname();
  const activeIndex = currentLocale === 'de' ? 1 : 0;

  return (
    <div
      role="group"
      aria-label={GROUP_LABEL}
      className="relative grid shrink-0 grid-cols-[2.5rem_2.5rem] rounded-full border border-border bg-surface/50 p-1"
    >
      {/* Thumb: inset by the container padding, one segment wide, moves exactly 100% of its width */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 top-1 bottom-1 w-10 rounded-full bg-accent-from/20 transition-transform duration-300 ease-in-out motion-reduce:transition-none"
        style={{transform: `translateX(${activeIndex * 100}%)`}}
      />
      {LOCALES.map((locale) => {
        const active = currentLocale === locale;
        return (
          <Link
            key={locale}
            href={pathname}
            locale={locale}
            scroll={false}
            lang={locale}
            aria-current={active ? 'true' : undefined}
            className={`${segmentClass} ${
              active ? 'text-text-primary' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {locale.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
