import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Cta, Container, FaqSection, JsonLd, KeyPoints, Section, SectionHead, type Faq } from '@/components/ui';
import { CtaBand } from '@/components/bands';
import { Playground, type PlaygroundInitial } from '@/components/Playground';
import { IntegrationGrid } from '@/components/IntegrationLogos';
import { HOME_INTEGRATIONS } from '@/lib/integrations';
import { AIRBNB_PLANS, FLIGHT_PLANS, GOOGLE_HOTELS_PLANS, HOTEL_PLANS, fmtRate, type Plan } from '@/lib/pricing';
import { FIXTURES } from '@/lib/fixtures';
import { playgroundDates } from '@/lib/format';
import { CLAUDE_AUTH_HINT_LABELLED, COUNTS, SITE, rapidApiPricingUrl } from '@/lib/site';
import { AddToClientButtons } from '@/components/AddToClientButtons';
import { PAID_TRIAL_LINE } from '@/lib/install-copy';

// The home page targets "travel data API" / "travel APIs"; title.absolute
// because the title already starts with the brand and the template would
// append " · FlightPowers" a second time.
export const metadata: Metadata = {
  ...withOg({
    title: 'FlightPowers: travel data API, live flight and hotel prices',
    description:
      'Travel data API for developers and agents: live Google Flights fares with a price band, round trips in one request, Booking.com rates. PRO from $10.',
    alternates: { canonical: '/' },
  }),
  title: { absolute: 'FlightPowers: travel data API, live flight and hotel prices' },
};

export const dynamic = 'force-static';

const faq: Faq[] = [
  {
    q: 'How quickly can I start building?',
    a: (
      <>
        Free tier signup takes under 2 minutes on RapidAPI - no credit card required. You get your API key instantly and can make your first request within 5 minutes. Test with the free tier ({FLIGHT_PLANS[0]!.quota} requests/month on flights, {HOTEL_PLANS[0]!.quota} on Booking.com, {AIRBNB_PLANS[0]!.quota} on Airbnb and Google Hotels) to verify integration, then upgrade when ready. Step-by-step guides:{' '}
        <Link href="/guides/google-flights-api-key" className="text-signal-400 underline underline-offset-4">
          How to get a Google Flights API key
        </Link>{' '}
        and{' '}
        <Link href="/guides/booking-com-api-key" className="text-signal-400 underline underline-offset-4">
          How to get a Booking.com API key
        </Link>
        . MCP servers work the same way: paste a config, restart your AI client, done.
      </>
    ),
  },
  {
    q: 'Is there a free tier?',
    a: `Yes. BASIC is $0 on RapidAPI, no card, with a hard cap: ${FLIGHT_PLANS[0]!.quota} requests per month on flights, ${HOTEL_PLANS[0]!.quota} on Booking.com, ${AIRBNB_PLANS[0]!.quota} on Airbnb and ${GOOGLE_HOTELS_PLANS[0]!.quota} on Google Hotels. Enough to verify your key and see the response shape. The live demo above runs real requests on our key if you want a quick look first. And if you want your own assistant to try it, add flights.flightpowers.com/mcp, sign in with Google, and your first 10 searches each day are free and ad-free on our key, with no RapidAPI key at all.`,
  },
  {
    q: 'Do flights and hotels share one plan?',
    a: 'No. They are separate APIs on RapidAPI with separate plans, prices, and rate limits. One RapidAPI account key works for both once you subscribe to each listing.',
  },
  {
    q: 'How is this different from scraping Google Flights myself?',
    a: 'A scraper you maintain breaks on markup changes. This API retries unreadable pages and provides clean JSON. You also avoid the legal and infrastructure complexity of running your own scraping operation.',
  },
  {
    q: 'Can my AI agent use this without me writing HTTP code?',
    a: 'Yes. Hosted MCP servers for Claude, Cursor, and any MCP client; open-source skills for Claude Code and OpenClaw; and an n8n community node. All first-party, all on the same live data.',
  },
  {
    q: 'What kind of support do you offer?',
    a: 'All plans include documentation, code examples, and email support. Response times are typically within 24 hours. For enterprise needs requiring SLAs or custom integrations, contact us through RapidAPI messaging.',
  },
];

function PlanMiniRows({ plans }: { plans: Plan[] }) {
  return (
    <ul className="mt-4 space-y-1.5 font-mono text-[12.5px] text-ink-300">
      {plans.map((p) => (
        <li key={p.name} className="flex items-baseline justify-between gap-3 tabular-nums">
          <span className={p.recommended ? 'text-signal-400' : ''}>{p.name}</span>
          <span className="flex-1 border-b border-dotted border-ink-700" aria-hidden="true" />
          <span>{p.priceMonthly === 0 ? '$0' : `$${p.priceMonthly}/mo`}</span>
          <span className="text-ink-500">{p.quota.toLocaleString('en-US')} req</span>
          <span className="text-ink-500 hidden sm:inline">{fmtRate(p)}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The three plays, in Matan's words (2026-09-09). One line each, each pointing at the
 * page that already documents it. Nothing here asserts a number that is not on that page
 * or in lib/pricing.ts.
 */
const PLAYS: { href: string; label: string; line: string }[] = [
  {
    href: '/guides/cheapest-destinations-from-one-airport',
    label: 'Scan for deals',
    line: 'One MCP call takes a date range and a list of airports and returns every fare, each with Google\u2019s low, typical or high verdict when Google shows one.',
  },
  {
    href: '/docs',
    label: 'Put live search in your app',
    line: 'REST endpoints on api.flightpowers.com, flat JSON, a working booking link on every result.',
  },
  {
    href: '/guides/five-minute-travel-agent',
    label: 'Run a 24/7 AI travel agent',
    line: 'It scans your routes every morning on the $10 plan. Sign in with Google, connect the server to Claude or ChatGPT.',
  },
];

/** The hero's facts, one line each on a phone. */
const HERO_FACTS: [string, string][] = [
  ['Live flight fares', 'from Google Flights'],
  ['Round trips', 'priced as one request'],
  ['Live hotel rates', 'from Booking.com'],
  ['REST and MCP', 'on one RapidAPI key'],
];

function PlayList() {
  return (
    <ol className="space-y-2.5">
      {PLAYS.map((p, i) => (
        <li key={p.href}>
          <Link
            href={p.href}
            className="group flex items-start gap-3 rounded-xl border rule bg-ink-900/40 px-4 py-3 hover:border-signal-600/50 transition-colors"
          >
            <span className="mt-0.5 shrink-0 font-mono text-[12px] text-signal-400 tabular-nums">{i + 1}</span>
            <span className="min-w-0">
              <span className="text-[15px] font-semibold text-ink-100 group-hover:text-signal-400">{p.label}</span>
              <span className="mt-0.5 block text-[14px] text-ink-400 leading-relaxed">{p.line}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export default function HomePage() {
  const oneway = FIXTURES.onewayLaxSfoLow;
  const geo = FIXTURES.hotelGeoRixos;

  // First paint for the playground: captured runs, labelled as such.
  const playgroundInitial: PlaygroundInitial = {
    flights: {
      capturedAt: oneway.captured_at,
      request: {
        from: oneway.request.body.from_airport as string,
        to: oneway.request.body.to_airport as string,
        date: oneway.request.body.departure_date as string,
      },
      flights: oneway.data.slice(0, 2),
      headers: oneway.headers ?? {},
    },
    hotels: {
      capturedAt: geo.captured_at,
      query: { hotel: 'Rixos Sungate', area: 'Antalya', checkin: '2026-10-05', checkout: '2026-10-10', countries: ['us', 'de', 'il'] },
      markets: (['us', 'de', 'il'] as const).map((c) => ({ country: c, result: geo.data[c] })),
    },
    formDates: playgroundDates(),
  };

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE.name,
          url: SITE.url,
          publisher: {
            '@type': 'Person',
            name: 'Matan Rabi',
            url: `${SITE.url}/about`,
          },
        }}
      />

      {/* ============================== HERO ============================== */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 hero-glow" aria-hidden="true" />
        <Container className="relative pt-12 sm:pt-20 pb-14 sm:pb-24">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
            <div className="pt-2">
              <p className="eyebrow">Live flight &amp; hotel prices for developers and agents</p>
              <h1 className="mt-4 text-hero font-semibold">
                Your own travel agent, scan deals <span className="text-signal-500">24/7</span>
              </h1>
              {/* Bullets only under the H1, then the demo button (Matan 2026-10-18). */}
              <ul className="mt-5 space-y-2 text-[15px] leading-snug text-ink-300">
                {HERO_FACTS.map(([lead, rest]) => (
                  <li key={lead} className="flex gap-2.5">
                    <span className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-ink-100">{lead}</strong> {rest}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Cta href="#demo" variant="primary">
                  Try the live demo ↓
                </Cta>
                {/* Growth push 2026-11-07: home -> RapidAPI clicks fell from ~15-20 to 7 a
                    week after the 10-18 hero lost its key buttons; /pricing turns 42% of its
                    visitors into a RapidAPI click. A test: roll back if home clicks are not
                    back near 15 a week by 2026-11-21. */}
                <Cta href="/pricing" variant="ghost">
                  See plans
                </Cta>
                <AddToClientButtons server="flights" clients={['claude']} claudeLabel="Add to Claude" claudeVariant="ghost" claudeHint={false} />
              </div>
              {/* The two key buttons became one text line (declutter 2026-12-09): the direct
                  RapidAPI doors stay in the hero, at a lighter weight. */}
              <p className="mt-4 text-[14px] text-ink-300 leading-relaxed">
                Free tier, no card:{' '}
                <a href={rapidApiPricingUrl('flights', 'hero')} rel="noopener" className="font-semibold text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  flights key
                </a>{' '}
                ·{' '}
                <a href={rapidApiPricingUrl('hotels', 'hero')} rel="noopener" className="font-semibold text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  hotels key
                </a>{' '}
                ·{' '}
                <Link href="/mcp" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  MCP for Claude, Cursor, ChatGPT
                </Link>
              </p>
              <p className="mt-1.5 text-[14px] text-ink-400 leading-relaxed">{PAID_TRIAL_LINE}</p>
              <p className="mt-1.5 text-[12.5px] text-ink-500 leading-relaxed">{CLAUDE_AUTH_HINT_LABELLED}</p>
            </div>
            <div className="scroll-mt-24">
              <Playground initial={playgroundInitial} />
            </div>
          </div>
        </Container>
      </div>

      {/* ======================= WAYS TO USE IT ======================== */}
      {/* Declutter pass 2026-12-09: the plays and the rate-parity card moved out of the
          hero into one scannable row; the hero keeps the H1, bullets and three buttons. */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Three ways to use it" title="Scan, build, or let an agent run it" />
          <Cta href="/guides" variant="ghost">
            All guides →
          </Cta>
        </div>
        <KeyPoints
          className="mt-8"
          items={[
            ...PLAYS.map((pl) => ({ title: pl.label, line: pl.line, href: pl.href })),
            {
              title: 'Watch rate parity',
              href: '/hotels-api/geo-pricing',
              line: (
                <>
                  <code className="font-mono text-[13px] text-signal-400">proxy_country</code> prices the same hotel room as
                  a guest booking from another market.
                </>
              ),
            },
          ]}
        />
        {/* Wordmarks are deliberately plain text: neither mark is licensed for third-party
            logo use without permission. See public/logos/SOURCES.md. */}
        <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <p className="w-full sm:w-auto font-mono text-[11px] uppercase tracking-[0.18em] text-ink-500">Live data from</p>
          <span className="rounded-lg border rule bg-ink-900/60 px-3.5 py-1.5 font-display text-[17px] font-semibold text-ink-100">
            Google Flights
          </span>
          <span className="rounded-lg border rule bg-ink-900/60 px-3.5 py-1.5 font-display text-[17px] font-semibold text-ink-100">
            Booking.com
          </span>
          <span className="w-full sm:w-auto text-[13px] text-ink-500">queried in real time on every request.</span>
        </div>
        <p className="mt-4 max-w-3xl text-[14px] text-ink-400 leading-relaxed">
          Also live:{' '}
          <Link href="/hotels-api/airbnb" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            Airbnb Live API
          </Link>
          {' · '}
          <Link href="/hotels-api/google-hotels" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            Google Hotels Live API
          </Link>
          {' · '}
          <Link href="/mcp/booking-hotels" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            our hotels server for Claude and Cursor
          </Link>{' '}
          (<code className="font-mono text-[13px] text-signal-400">compare_hotel_rates</code> prices the same stay on
          Booking.com and Airbnb in one call).
        </p>
      </Section>

      {/* ========================= INTEGRATIONS ========================= */}
      <Section id="integrations">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead
            eyebrow="Integrations"
            title="Works where you already build"
            lede="One key, the same live data, twelve doors."
          />
          <Cta href="/integrations" variant="ghost">
            All integrations →
          </Cta>
        </div>
        <div className="mt-8">
          <IntegrationGrid items={HOME_INTEGRATIONS} />
        </div>
      </Section>

      {/* ================== THE APIS + PRICING, TOGETHER ================== */}
      <Section id="apis">
        <SectionHead
          eyebrow="The APIs"
          title="Two APIs, priced separately"
          lede="Flights and hotels are separate products with separate plans. Within each, every plan gets every endpoint; you only choose volume and rate limit."
        />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border rule bg-ink-900/60 p-5 sm:p-8 flex flex-col">
            <h3 className="text-xl font-semibold text-ink-100">Google Flights Live API</h3>
            <p className="mt-2 text-[15px] text-ink-400">Live flight pricing with booking links.</p>
            <ul className="mt-4 space-y-1.5 font-mono text-[13px] text-ink-300">
              <li>
                <Link href="/flights-api/one-way" className="hover:text-signal-400">
                  POST /oneway <span className="text-ink-500">· one-way search</span>
                </Link>
              </li>
              <li>
                <Link href="/flights-api/round-trip" className="hover:text-signal-400">
                  POST /roundtrip <span className="text-ink-500">· paired itineraries</span>
                </Link>
              </li>
            </ul>
            <PlanMiniRows plans={FLIGHT_PLANS} />
            <div className="mt-6 flex flex-wrap gap-3">
              <Cta href={rapidApiPricingUrl('flights', 'pricing')} external variant="primary">
                Get a flights key →
              </Cta>
              <Cta href="/flights-api" variant="ghost">
                Docs
              </Cta>
            </div>
          </div>
          <div className="rounded-2xl border rule bg-ink-900/60 p-5 sm:p-8 flex flex-col">
            <h3 className="text-xl font-semibold text-ink-100">Booking.com Live API</h3>
            <p className="mt-2 text-[15px] text-ink-400">Live rates, room-level pricing, and per-country quotes.</p>
            <ul className="mt-4 space-y-1.5 font-mono text-[13px] text-ink-300">
              <li>
                <Link href="/hotels-api/search" className="hover:text-signal-400">
                  POST /search <span className="text-ink-500">· {COUNTS.hotelFilters} filters</span>
                </Link>
              </li>
              <li>
                <Link href="/hotels-api/by-name" className="hover:text-signal-400">
                  POST /hotel_by_name <span className="text-ink-500">· no property IDs</span>
                </Link>
              </li>
              <li>
                <Link href="/hotels-api/bulk" className="hover:text-signal-400">
                  POST /hotel <span className="text-ink-500">· every room in one property</span>
                </Link>
              </li>
              <li>
                <Link href="/hotels-api/geo-pricing" className="hover:text-signal-400">
                  proxy_country <span className="text-ink-500">· on every endpoint</span>
                </Link>
              </li>
            </ul>
            <PlanMiniRows plans={HOTEL_PLANS} />
            <div className="mt-6 flex flex-wrap gap-3">
              <Cta href={rapidApiPricingUrl('hotels', 'pricing')} external variant="primary">
                Get a hotels key →
              </Cta>
              <Cta href="/hotels-api" variant="ghost">
                Docs
              </Cta>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Cta href="/pricing" variant="ghost">
            Full pricing: overage, $ per 1k, Apify option →
          </Cta>
          <p className="font-mono text-[11px] text-ink-500">Plans read from the live listings; the listing is authoritative.</p>
        </div>
        <ul className="mt-6 max-w-3xl space-y-2 text-[14px] text-ink-400 leading-relaxed">
          <li>
            New to RapidAPI? Step by step:{' '}
            <Link href="/guides/google-flights-api-key" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
              Google Flights API key
            </Link>{' '}
            ·{' '}
            <Link href="/guides/booking-com-api-key" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
              Booking.com API key
            </Link>
          </li>
          {/* The sanctioned SerpApi line (their cheapest plan re-read 2026-09-26). */}
          <li>
            PRO is about a sixth of SerpApi&apos;s price per search (their cheapest plan is $25 for 1,000).{' '}
            <Link href="/compare" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
              Compare
            </Link>
          </li>
          <li>
            RapidAPI popularity: Google Flights Live API <strong className="text-ink-200">9.9/10</strong> · Booking Live API{' '}
            <strong className="text-ink-200">9.7/10</strong>{' '}
            <span className="font-mono text-[11px] text-ink-500">(read 2026-10-27)</span>
          </li>
        </ul>
      </Section>

      {/* ============================== FAQ ============================== */}
      <Section>
        <FaqSection collapsible items={faq} />
      </Section>

      {/* =========================== CLOSING CTA ========================= */}
      <Section bordered={false} className="!pt-4">
        <CtaBand medium="hero" showBoth={true} />
      </Section>
    </>
  );
}
