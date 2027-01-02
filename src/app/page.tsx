import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Code, Cta, Container, FaqSection, JsonLd, KeyPoints, Section, SectionHead, type Faq } from '@/components/ui';
import { Playground, type PlaygroundInitial } from '@/components/Playground';
import { IntegrationGrid } from '@/components/IntegrationLogos';
import { HOME_INTEGRATIONS } from '@/lib/integrations';
import { AIRBNB_PLANS, FLIGHT_PLANS, GOOGLE_HOTELS_PLANS, HOTEL_PLANS, fmtRate, type Plan } from '@/lib/pricing';
import { FIXTURES } from '@/lib/fixtures';
import { playgroundDates } from '@/lib/format';
import { CLAUDE_AUTH_HINT_LABELLED, COUNTS, SITE, rapidApiPricingUrl } from '@/lib/site';
import { AddToClientButtons } from '@/components/AddToClientButtons';
import { PAID_TRIAL_LINE } from '@/lib/install-copy';
import { onewaySnippets } from '@/lib/snippets';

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
];

export default function HomePage() {
  const oneway = FIXTURES.onewayJfkCun;
  const geo = FIXTURES.hotelGeoRixos;
  const flightsPro = FLIGHT_PLANS.find((p) => p.priceMonthly > 0)!;
  const hotelsPro = HOTEL_PLANS.find((p) => p.priceMonthly > 0)!;

  // The worked example under the hero: the cheapest row of the captured run.
  const ex = [...oneway.data].sort((a, b) => a.price_as_number - b.price_as_number)[0]!;
  const exCity = (airport: string) => airport.split(' (')[0]!;
  const exDate = new Date(`${ex.departure_date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const exRequest = onewaySnippets({
    from: String(oneway.request.body.from_airport),
    to: String(oneway.request.body.to_airport),
    date: String(oneway.request.body.departure_date),
  }).curl;
  const exResponse = JSON.stringify(
    {
      from_airport: ex.from_airport,
      to_airport: ex.to_airport,
      departure_date: ex.departure_date,
      airline: ex.airline,
      price: ex.price,
      price_as_number: ex.price_as_number,
      duration: ex.duration,
      stops: ex.stops,
      price_insights_low: ex.price_insights_low,
      price_insights_high: ex.price_insights_high,
      price_range_in_relation_to_other_periods: ex.price_range_in_relation_to_other_periods,
      buy_link: 'https://www.google.com/travel/flights?tfs=…',
    },
    null,
    2
  );

  // First paint for the playground: captured runs, labelled as such.
  const playgroundInitial: PlaygroundInitial = {
    flights: {
      capturedAt: oneway.captured_at,
      request: {
        from: oneway.request.body.from_airport as string,
        to: oneway.request.body.to_airport as string,
        date: oneway.request.body.departure_date as string,
      },
      flights: oneway.data.slice(0, 3),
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
      {/* Declutter v3 (2026-12-09, Matan: "still very packed"): H1 on two lines, one subhead,
          three bullets, TWO buttons. The primary stays a key button: home -> RapidAPI clicks
          fell each time the hero had none (10-18 and the first 12-09 pass). Hotels key,
          plans and Add to Claude moved to the "Pick how you use it" row right below. */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 hero-glow" aria-hidden="true" />
        <Container className="relative pt-12 sm:pt-20 pb-14 sm:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-12">
            <div className="pt-2 lg:pt-6">
              <h1 className="text-[2.5rem] sm:text-[3.25rem] lg:text-[3rem] xl:text-[3.5rem] font-semibold leading-[1.06] tracking-[-0.03em]">
                <span className="sm:whitespace-nowrap">Your own travel agent,</span>{' '}
                <span className="sm:whitespace-nowrap">
                  scan deals <span className="text-signal-500">24/7</span>
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-300">
                FlightPowers is a travel data API: live Google Flights fares and Booking.com hotel rates as clean JSON, for your
                app or your AI agent.
              </p>
              <ul className="mt-6 space-y-2.5 text-[15px] leading-snug text-ink-300">
                {HERO_FACTS.map(([lead, rest]) => (
                  <li key={lead} className="flex gap-2.5">
                    <span className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-ink-100">{lead}</strong> {rest}
                    </span>
                  </li>
                ))}
              </ul>
              {/* The price in plain words above the fold: the 12-09 declutter had moved the free tier
                  and price lines out of the hero. */}
              <p className="mt-5 text-[14.5px] leading-relaxed text-ink-300">
                Free: <strong className="font-semibold text-ink-100">{FLIGHT_PLANS[0]!.quota} flight searches a month</strong>, no card.
                Paid from <strong className="font-semibold text-ink-100">${flightsPro.priceMonthly} a month</strong> for{' '}
                {flightsPro.quota.toLocaleString('en-US')} searches (hotels: {hotelsPro.quota.toLocaleString('en-US')}).
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Cta href={rapidApiPricingUrl('flights', 'hero')} external variant="accent">
                  Get a flights key →
                </Cta>
                <Cta href="#demo" variant="ghost">
                  {/* Short label on phones so both buttons fit one row at 390 px. */}
                  <span className="sm:hidden">Live demo ↓</span>
                  <span className="hidden sm:inline">Try the live demo ↓</span>
                </Cta>
              </div>
            </div>
            <div className="scroll-mt-24">
              <Playground initial={playgroundInitial} />
            </div>
          </div>
        </Container>
      </div>

      {/* ======================== ONE REAL REQUEST ======================== */}
      {/* One concrete example in plain sight: the exact request and the cheapest row it returned,
          from the captured live run in lib/fixtures (the same run the demo box starts with). */}
      <Section className="!pt-4">
        <SectionHead
          eyebrow="One request, one answer"
          title={`${exCity(ex.from_airport)} to ${exCity(ex.to_airport)}, ${exDate}: ${ex.price}`}
          lede={`One call to the flights API. The cheapest live fare it returned was ${ex.price} on ${ex.airline.split(" | ").join(" and ")}${ex.stops === 0 ? ', nonstop' : ''}. Google put the usual range for that date at $${ex.price_insights_low} to $${ex.price_insights_high} and marked it ${ex.price_range_in_relation_to_other_periods}.`}
        />
        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Code label="Request">{exRequest}</Code>
          <Code label={`Response · cheapest row, trimmed · fetched ${oneway.captured_at}`}>{exResponse}</Code>
        </div>
      </Section>

      {/* ====================== PICK HOW YOU USE IT ====================== */}
      {/* One card per door, one button each. The fine print that sat under the hero
          buttons lives on the Claude card now. */}
      <Section>
        <SectionHead title="Pick how you use it" />
        <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <li className="flex flex-col rounded-2xl border rule bg-ink-900/50 p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400">REST API</p>
            <h3 className="mt-2 text-xl font-semibold text-ink-100">Google Flights Live API</h3>
            <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-400">
              One-way and round-trip fares with a booking link, from ${FLIGHT_PLANS.find((p) => p.priceMonthly > 0)!.priceMonthly}/month.
            </p>
            <div className="mt-5">
              <Cta href="/pricing" variant="ghost">
                See plans
              </Cta>
            </div>
          </li>
          <li className="flex flex-col rounded-2xl border rule bg-ink-900/50 p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400">Hotels API</p>
            <h3 className="mt-2 text-xl font-semibold text-ink-100">Booking.com Live API</h3>
            <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-400">
              Live rates by city or hotel name, priced from the market you pick.
            </p>
            <div className="mt-5">
              <Cta href={rapidApiPricingUrl('hotels', 'hero')} external variant="accent">
                Hotels key →
              </Cta>
            </div>
          </li>
          <li className="flex flex-col rounded-2xl border rule bg-ink-900/50 p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400">For your AI</p>
            <h3 className="mt-2 text-xl font-semibold text-ink-100">Add to Claude</h3>
            <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-400">{PAID_TRIAL_LINE}</p>
            <div className="mt-5">
              <AddToClientButtons server="flights" clients={['claude']} claudeLabel="Add to Claude" claudeVariant="primary" claudeHint={false} />
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-ink-500">{CLAUDE_AUTH_HINT_LABELLED}</p>
          </li>
        </ul>
      </Section>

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
          lede="Separate plans for flights and hotels. Every plan gets every endpoint."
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
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Cta href="/pricing" variant="ghost">
            Full pricing →
          </Cta>
          <p className="text-[13.5px] text-ink-500">
            Also live:{' '}
            <Link href="/hotels-api/airbnb" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              Airbnb Live API
            </Link>
            {' · '}
            <Link href="/hotels-api/google-hotels" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              Google Hotels Live API
            </Link>
            {' · '}
            <Link href="/mcp/google-flights" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              Google Flights MCP
            </Link>
            {' · '}
            <Link href="/mcp/booking-hotels" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              hotels server for Claude
            </Link>
            {' · '}
            <Link href="/guides/google-flights-api-key" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              Flights key guide
            </Link>
            {' · '}
            <Link href="/guides/booking-com-api-key" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              Booking.com key guide
            </Link>
            {' · '}
            <Link href="/compare" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              Compare
            </Link>
          </p>
        </div>
        <p className="mt-4 text-[13.5px] text-ink-500">
          Switching from another API?{' '}
          <Link href="/compare/amadeus-self-service-alternative" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
            Amadeus Self-Service
          </Link>
          {' · '}
          <Link href="/compare/duffel-alternative" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
            Duffel
          </Link>
          {' · '}
          <Link href="/compare/serpapi-alternative" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
            SerpApi
          </Link>
        </p>
      </Section>

      {/* ============================== FAQ ============================== */}
      <Section>
        <FaqSection collapsible items={faq} />
      </Section>

    </>
  );
}
