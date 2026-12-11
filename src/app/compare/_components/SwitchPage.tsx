import Link from 'next/link';
import type { ReactNode } from 'react';
import { PlanBox } from '@/components/PlanBox';
import { TrackedLink } from '@/components/TrackedLink';
import { Breadcrumbs, Code, Container, Details, FaqSection, JsonLd, KeyPoints, Section, SectionHead, type Faq } from '@/components/ui';
import { FLIGHT_PLANS } from '@/lib/pricing';
import { SITE, rapidApiPricingUrl } from '@/lib/site';
import { OtherAlternatives } from './OtherAlternatives';

/**
 * The "switching from X" page (p100-seo, 2026-12-11): one short page per rival a
 * buyer must or wants to leave. Same five sections everywhere, in the declutter
 * layout of 2026-12-09: hero (H1, one line, three bullets, two buttons), same /
 * different cards, the migration snippet (their call next to ours), what it costs
 * (PlanBox), FAQ, and one folded Details block with the dated sources.
 *
 * Every rival fact on these pages is quoted from the rival's own page, read on
 * `read`; every number of ours comes from lib/pricing.ts.
 */
export const PRO = FLIGHT_PLANS.find((p) => p.name === 'PRO')!;

export type SwitchPageProps = {
  path: string;
  /** short rival name for the breadcrumb */
  crumb: string;
  h1: ReactNode;
  /** the buyer's situation, one line */
  situation: ReactNode;
  bullets: ReactNode[];
  same: { title: string; line: ReactNode }[];
  different: { title: string; line: ReactNode }[];
  before: { label: string; code: string };
  after: { label: string; code: string };
  /** one short paragraph under the two code blocks: the field mapping in words */
  mapping: ReactNode;
  faq: Faq[];
  /** the dated quotes from the rival's own pages */
  sources: ReactNode;
  /** longer reads on our site about the same rival */
  more: { href: string; label: string }[];
  /** the day the rival's pages were read (ISO) */
  read: string;
  headline: string;
  description: string;
};

export function SwitchPage(p: SwitchPageProps) {
  const slug = p.path.replace(/^\/+/, '').replace(/[^a-z0-9]+/g, '-');
  const heroHref = rapidApiPricingUrl('flights', 'compare', `switch-${slug}-hero`);
  const heroUrl = new URL(heroHref);
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: p.headline,
          description: p.description,
          url: `${SITE.url}${p.path}`,
          datePublished: p.read,
          dateModified: p.read,
          author: { '@type': 'Person', name: 'Matan Rabi' },
          publisher: { '@type': 'Organization', name: 'FlightPowers' },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
            { '@type': 'ListItem', position: 2, name: 'Compare', item: `${SITE.url}/compare` },
            { '@type': 'ListItem', position: 3, name: p.crumb, item: `${SITE.url}${p.path}` },
          ],
        }}
      />

      <Container className="pt-8 sm:pt-10 pb-4">
        <Breadcrumbs
          trail={[
            { href: '/', label: 'Home' },
            { href: '/compare', label: 'Compare' },
            { href: p.path, label: p.crumb },
          ]}
        />
        <h1 className="mt-6 text-[2rem] sm:text-[2.6rem] xl:text-[2.75rem] leading-[1.08] tracking-[-0.02em] font-semibold max-w-4xl">
          {p.h1}
        </h1>
        <p className="lede mt-4 max-w-3xl">{p.situation}</p>
        <ul className="mt-5 max-w-3xl space-y-2 text-[15px] text-ink-300">
          {p.bullets.map((b, i) => (
            <li key={i} className="flex gap-2.5">
              <span aria-hidden="true" className="text-signal-400">
                ·
              </span>
              <span className="min-w-0">{b}</span>
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <TrackedLink href={heroHref} target={`${heroUrl.host}${heroUrl.pathname}`} medium="switch-hero" className="btn btn-primary">
            Get PRO, ${PRO.priceMonthly} a month →
          </TrackedLink>
          <Link href="/#demo" className="btn btn-ghost">
            Try the live demo
          </Link>
        </div>
        <p className="mt-3 text-[13px] text-ink-500">
          Opens the plans on RapidAPI. Free plan first if you like: {FLIGHT_PLANS[0]!.quota} searches a month, no card. Your
          key is on the Endpoints tab.
        </p>
        <p className="mt-2 font-mono text-[11px] text-ink-500">Their pages read {p.read}</p>
      </Container>

      <Section>
        <SectionHead title="What stays the same, what changes" />
        <p className="mt-8 font-mono text-[12px] text-signal-400">Same</p>
        <KeyPoints className="mt-3" items={p.same} />
        <p className="mt-8 font-mono text-[12px] text-signal-400">Different</p>
        <KeyPoints className="mt-3" items={p.different} />
      </Section>

      <Section>
        <SectionHead title="The migration: their call, then ours" />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Code label={p.before.label}>{p.before.code}</Code>
          <Code label={p.after.label}>{p.after.code}</Code>
        </div>
        <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-ink-400">{p.mapping}</p>
      </Section>

      <Section>
        <PlanBox page={p.path} listings={['flights', 'hotels']} medium="compare" title="What it costs to switch" />
      </Section>

      <Section>
        <FaqSection items={p.faq} collapsible />
      </Section>

      <Section>
        <SectionHead title="Details" />
        <div className="mt-8 max-w-4xl space-y-3">
          <Details summary="Sources, quoted from their own pages" hint={`read ${p.read}`} h2>
            <div className="space-y-3 text-[14.5px] leading-relaxed text-ink-400">{p.sources}</div>
          </Details>
          <Details summary="Longer reads on this site" h2>
            <ul className="space-y-2 text-[14.5px]">
              {p.more.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Details>
          <Details summary="Other alternatives" h2>
            <OtherAlternatives current={p.path} />
          </Details>
        </div>
      </Section>
    </>
  );
}

export const link = 'text-signal-400 underline underline-offset-4 hover:text-signal-500';
