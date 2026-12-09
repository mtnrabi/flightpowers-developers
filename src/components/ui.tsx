import Link from 'next/link';
import type { ReactNode } from 'react';
import { ogImagePath } from '@/app/og/card-url';
import { completeArticleNode, type ArticleDefaults } from '@/lib/jsonld';
import { ORGANIZATION_ID } from '@/lib/schema-offers';
import { SITE } from '@/lib/site';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Section({
  children,
  className = '',
  bordered = true,
  id,
}: {
  children: ReactNode;
  className?: string;
  bordered?: boolean;
  id?: string;
}) {
  return (
    <section id={id} className={`${bordered ? 'border-t rule' : ''} py-12 sm:py-24 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lede,
  accent,
}: {
  eyebrow?: string;
  title: string;
  lede?: string | ReactNode;
  /** substring of the title rendered in the accent color */
  accent?: string;
}) {
  let node: ReactNode = title;
  if (accent && title.includes(accent)) {
    const [before, after] = title.split(accent, 2) as [string, string];
    node = (
      <>
        {before}
        <span className="text-signal-500">{accent}</span>
        {after}
      </>
    );
  }
  return (
    <div className="max-w-2xl">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className={`text-[1.75rem] sm:text-4xl font-semibold ${eyebrow ? 'mt-3' : ''}`}>{node}</h2>
      {lede ? <p className="lede mt-4">{lede}</p> : null}
    </div>
  );
}

export function Cta({
  href,
  children,
  variant = 'primary',
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'accent' | 'ghost';
  external?: boolean;
}) {
  const cls = variant === 'primary' ? 'btn btn-primary' : variant === 'accent' ? 'btn btn-accent' : 'btn btn-ghost';
  return external ? (
    <a href={href} rel="noopener" className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function CheckBullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5 text-[15px] text-ink-300">
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" className="mt-0.5 shrink-0 text-verdict-low">
            <path d="M4 10.5 8.5 15 16 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Server-rendered code block. No syntax-highlighting runtime ships to the browser. */
export function Code({ label, children }: { label?: string; children: string }) {
  return (
    <figure className="terminal">
      {label ? (
        <figcaption className="terminal-bar">
          <span className="terminal-dots flex gap-1.5" aria-hidden="true">
            <span className="bg-ink-600" />
            <span className="bg-ink-600" />
            <span className="bg-signal-600" />
          </span>
          <span className="uppercase tracking-wider">{label}</span>
        </figcaption>
      ) : null}
      <pre tabIndex={0} className="overflow-x-auto p-4 text-[12.5px] leading-relaxed">
        <code className="font-mono text-ink-200">{children}</code>
      </pre>
    </figure>
  );
}

export function FieldRow({ name, type, children }: { name: string; type?: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-6 py-4 border-b rule last:border-b-0">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <code className="field">{name}</code>
        {type ? <span className="font-mono text-[11px] text-ink-600">{type}</span> : null}
      </div>
      <p className="text-[15px] text-ink-300 leading-relaxed">{children}</p>
    </div>
  );
}

export function Feature({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border rule bg-ink-900/60 p-6">
      <h3 className="text-[16px] font-semibold text-ink-100">{title}</h3>
      <p className="mt-2 text-[15px] text-ink-400 leading-relaxed">{children}</p>
    </div>
  );
}

export function Breadcrumbs({ trail }: { trail: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-mono text-[11px] text-ink-600">
      <ol className="flex flex-wrap items-center gap-1.5">
        {trail.map((crumb, i) => (
          <li key={crumb.href} className="flex items-center gap-1.5">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {i === trail.length - 1 ? (
              <span className="text-ink-400">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="hover:text-ink-300">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type Faq = { q: string; a: string | ReactNode };

/** Renders the FAQ as real HTML *and* emits FAQPage JSON-LD from the same array. */
export function FaqSection({
  items,
  heading = 'Questions, answered plainly',
  collapsible = false,
}: {
  items: Faq[];
  heading?: string;
  /** product pages (declutter 2026-12-09): each answer folds under its question; the text stays in the HTML. */
  collapsible?: boolean;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items
      .filter((item) => typeof item.a === 'string')
      .map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
  };
  return (
    <>
      <SectionHead title={heading} />
      {collapsible ? (
        <div className="mt-8 max-w-3xl border-b rule">
          {items.map((item) => (
            <details key={item.q} className="group border-t rule">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                <h3 className="text-[16px] font-semibold text-ink-100 group-hover:text-signal-400">{item.q}</h3>
                <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-[18px] leading-none text-signal-400 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="pb-6 -mt-1 text-[15px] text-ink-400 leading-relaxed">{item.a}</div>
            </details>
          ))}
        </div>
      ) : (
        <dl className="mt-8 max-w-3xl">
          {items.map((item) => (
            <div key={item.q} className="border-t rule py-6">
              <dt className="text-[16px] font-semibold text-ink-100">{item.q}</dt>
              <dd className="mt-2 text-[15px] text-ink-400 leading-relaxed">{item.a}</dd>
            </div>
          ))}
        </dl>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

const ARTICLE_DEFAULTS: ArticleDefaults = {
  organizationId: ORGANIZATION_ID,
  organizationName: SITE.name,
  authorName: 'Matan Rabi',
  authorUrl: `${SITE.url}/about`,
  imageFor: (title) => `${SITE.url}${ogImagePath(title)}`,
};

/**
 * An article node (TechArticle, HowTo, BlogPosting) also gets the publisher
 * @id, the author url and the share-card image it is missing; see lib/jsonld.ts.
 * Every other node is rendered exactly as passed.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const node = completeArticleNode(data, ARTICLE_DEFAULTS);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }} />;
}

function formatGuideDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * The dates the JsonLd TechArticle block already carries (datePublished /
 * dateModified), rendered as a small visible byline. Every guide passes the
 * same two ISO dates here, so this is the one place that decides how a
 * published/updated date looks across the whole guide template.
 */
export function GuideDates({ published, updated }: { published: string; updated: string }) {
  return (
    <p className="mt-2 text-[13px] text-ink-500">
      Published {formatGuideDate(published)}
      {updated !== published ? <> · Updated {formatGuideDate(updated)}</> : null}
    </p>
  );
}

export function VerdictBadge({ verdict }: { verdict: 'low' | 'typical' | 'high' | null | undefined }) {
  if (!verdict) return <span className="font-mono text-[11px] text-ink-600">no band</span>;
  return <span className={`verdict verdict-${verdict}`}>{verdict}</span>;
}

/**
 * Google's price band rendered as a track, with the fare's position on it.
 * Pure SVG-free CSS; server-renderable.
 */
export function PriceBand({
  low,
  high,
  price,
  label,
}: {
  low: number;
  high: number;
  price: number;
  label?: string;
}) {
  // Position the price on a track that extends 25% beyond the band each side.
  const span = high - low || 1;
  const min = low - span * 0.35;
  const max = high + span * 0.35;
  const pct = Math.min(98, Math.max(2, ((price - min) / (max - min)) * 100));
  const lowPct = ((low - min) / (max - min)) * 100;
  const highPct = ((high - min) / (max - min)) * 100;
  return (
    <div className="w-full">
      {label ? <p className="font-mono text-[11px] text-ink-400 mb-1.5">{label}</p> : null}
      <div className="relative h-2 rounded-full bg-ink-800">
        <div
          className="absolute inset-y-0 rounded-full bg-ink-600"
          style={{ left: `${lowPct}%`, width: `${highPct - lowPct}%` }}
          aria-hidden="true"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-3.5 rounded-full border-2 border-ink-950 bg-signal-500"
          style={{ left: `${pct}%` }}
          aria-hidden="true"
        />
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[11px] text-ink-500">
        <span className="text-ink-400">${low} low</span>
        <span className="text-ink-400">${high} high</span>
      </div>
    </div>
  );
}

/** Honesty label for canned output. Required next to anything not live. */
export function CapturedBadge({ date }: { date: string }) {
  return (
    <span className="captured-badge">
      <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
        <circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M6 3.5V6l1.8 1.2" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      captured run · {date}
    </span>
  );
}

/**
 * Collapsible block for long reference text (declutter pass 2026-12-09). Native
 * <details>: no JS, and the text stays in the server-rendered HTML, so search engines
 * and llms readers still see it. Use it to fold reference tables, long field lists and
 * secondary explanations under a short visible summary.
 */
export function Details({
  summary,
  hint,
  children,
  className = '',
  id,
  h2 = false,
}: {
  summary: ReactNode;
  /** a short grey line after the summary, e.g. "every field, with types" */
  hint?: string;
  children: ReactNode;
  className?: string;
  id?: string;
  /** render the summary as an <h2> (same look): a section folded into "Details" keeps its heading in the outline */
  h2?: boolean;
}) {
  const label = 'text-[15px] sm:text-[16px] font-semibold text-ink-100 group-hover:text-signal-400';
  return (
    <details id={id} className={`group rounded-2xl border rule bg-ink-900/40 ${id ? 'scroll-mt-24' : ''} ${className}`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          {h2 ? <h2 className={`${label} leading-snug tracking-normal`}>{summary}</h2> : <span className={label}>{summary}</span>}
          {hint ? <span className="mt-0.5 block text-[13px] text-ink-500">{hint}</span> : null}
        </span>
        <span
          aria-hidden="true"
          className="shrink-0 font-mono text-[18px] leading-none text-signal-400 transition-transform group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="border-t rule px-5 pb-6 pt-5 sm:px-6">{children}</div>
    </details>
  );
}

/**
 * The closing "Details" block of a page (declutter v4, 2026-12-09): one quiet section
 * title, then a stack of folds. Long reference text lives here so the visible page is
 * at most five sections of title + one line + cards.
 */
export function MoreSection({ title = 'Details', lede, children }: { title?: string; lede?: string; children: ReactNode }) {
  return (
    <Section>
      <SectionHead title={title} lede={lede} />
      <div className="mt-8 max-w-4xl space-y-3">{children}</div>
    </Section>
  );
}

/**
 * Three or four short facts as cards: a bold lead and one line each. The scanning
 * replacement for a paragraph wall (declutter pass 2026-12-09).
 */
export function KeyPoints({ items, className = '' }: { items: { title: ReactNode; line: ReactNode; href?: string }[]; className?: string }) {
  const cols = items.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : items.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2';
  return (
    <ul className={`grid grid-cols-1 gap-3 sm:gap-4 ${cols} ${className}`}>
      {items.map((it, i) => {
        const body = (
          <>
            <span className="block text-[15px] font-semibold text-ink-100">{it.title}</span>
            <span className="mt-1 block text-[14px] leading-relaxed text-ink-400">{it.line}</span>
          </>
        );
        return (
          <li key={i}>
            {it.href ? (
              <Link
                href={it.href}
                className="block h-full rounded-xl border rule bg-ink-900/50 px-4 py-4 transition-colors hover:border-signal-600/50"
              >
                {body}
              </Link>
            ) : (
              <div className="h-full rounded-xl border rule bg-ink-900/50 px-4 py-4">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
