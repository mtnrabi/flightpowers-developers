import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand } from '@/components/bands';
import { ExecuteWidget } from '@/components/ExecuteWidget';
import { Mono, ResponseChunk } from '@/components/ResponseChunk';
import { PricingTable } from '@/components/PricingTable';
import {
  Breadcrumbs,
  CheckBullets,
  Container,
  Cta,
  FaqSection,
  FieldRow,
  JsonLd,
  Section,
  SectionHead,
  VerdictBadge,
  type Faq,
} from '@/components/ui';
import { FIXTURES } from '@/lib/fixtures';
import { FLIGHT_PLANS, RENEWAL_LINE } from '@/lib/pricing';
import { COUNTS, SITE, rapidApiPricingUrl } from '@/lib/site';
import { apiNode } from '@/lib/schema-offers';

// The head term first, the source second; title.absolute keeps the template's
// " · FlightPowers" suffix off so the tag stays under 60 chars.
// Retitled 2026-11-17 (SEO quick wins, GSC 28 days to 11-17): the page sits at
// position 13.6 on 2,069 impressions, and its buyer queries are 'google flight api'
// (336 impressions, position 21), 'google flights api' (280, 27.9), 'flight price api'
// (125, 37.3) and 'google flights api pricing' (12, 3.6). The title now leads with
// "Google Flights API", names "flight prices" and carries the PRO price from
// lib/pricing.ts. The og card keeps a literal title (src/app/og/titles.ts).
const FLIGHTS_PRO = FLIGHT_PLANS.find((p) => p.name === 'PRO')!;
export const metadata: Metadata = {
  ...withOg({
    title: 'Google Flights API: live flight prices as JSON',
    description: `Google Flights API for live flight prices: one-way, round-trip and cheapest-dates fares as JSON, with Google's low/typical/high price band. Free tier; PRO $${FLIGHTS_PRO.priceMonthly} for ${FLIGHTS_PRO.quota.toLocaleString('en-US')}.`,
    alternates: { canonical: '/flights-api' },
  }),
  title: {
    absolute: `Google Flights API: live flight prices as JSON, PRO $${FLIGHTS_PRO.priceMonthly}/mo`,
  },
};

export const dynamic = 'force-static';

const ENDPOINT_PAGES = [
  {
    href: '/flights-api/one-way',
    method: 'POST /oneway',
    label: 'One-way search',
    sub: 'The base endpoint: route and date in, every live fare out. Full filter set, flat JSON.',
  },
  {
    href: '/flights-api/round-trip',
    method: 'POST /roundtrip',
    label: 'Round-trip search',
    sub: 'One object per itinerary, both legs pre-paired, with combined price, duration, and stops.',
  },
  {
    href: '/flights-api/cheapest-dates',
    method: 'POST /cheapest_dates',
    label: 'Cheapest dates',
    sub: 'Google’s lowest fare for every date of a month (or up to 61 days) in one request.',
  },
  {
    href: '/flights-api/multi-airport',
    method: 'POST /*_multi_airport',
    label: 'Multi-airport search',
    sub: 'Up to 4 airports a side and 8 airport pairs in one request, one ranked list back.',
  },
  {
    href: '/flights-api/price-insights',
    method: 'response fields',
    label: 'Price insights',
    sub: 'Google’s historical price band and its low | typical | high verdict, when Google shows one.',
  },
  {
    href: '/flights-api/search-status',
    method: 'response headers',
    label: 'Search status',
    sub: 'ok | empty | partial | degraded. An empty array is an answer, never a shrug.',
  },
  {
    href: '/flights-api/parallel-date-scan',
    method: 'rate limits',
    label: 'Parallel date scans',
    sub: `${COUNTS.flightsRateLimits} req/min by plan: a whole month of dates in one burst.`,
  },
] as const;

const GAPS: { problem: string; answer: string }[] = [
  {
    problem: 'Round-trips return broken or unpaired legs',
    answer: 'A real /roundtrip endpoint with paired itineraries and combined totals.',
  },
  {
    problem: 'No sense of whether a price is good',
    answer: 'Google’s own price band and a low | typical | high verdict when Google shows one.',
  },
  {
    problem: 'You have to bring your own SerpApi key and pay twice',
    answer: 'One subscription. No third-party key, no second bill.',
  },
  {
    problem: 'An empty response could mean “no flights” or a failed scrape, and you cannot tell which',
    answer:
      'Failed reads are retried, and an empty array counts as an answer only when the page said so. X-Search-Status tells a real empty apart from a degraded search, and opt-in strict turns a degraded one into a 503.',
  },
  {
    problem: 'Blocked by Google under load',
    answer: 'Residential proxy routing on by default, switchable per request.',
  },
  {
    problem: 'Filters are a thin subset of the Google Flights UI',
    answer: 'Stops, airlines, exclusions, time-of-day windows per leg, cabin, passenger mix, max price, currency.',
  },
  {
    problem: 'Serial only, so flexible dates take minutes',
    answer: `Rate limits sized for parallel date scans: ${COUNTS.flightsRateLimits} requests per minute by plan.`,
  },
];

const PAID = FLIGHT_PLANS.filter((p) => p.priceMonthly > 0);
const planName = (n: string) => n[0] + n.slice(1).toLowerCase();

const faq: Faq[] = [
  {
    q: 'Is there a free Google Flights API?',
    a: "Yes, with limits. The FlightPowers Google Flights API on RapidAPI has a BASIC plan with 50 requests per month at $0, no card required. That is enough to verify your key and see the response shape, not to evaluate or use day-to-day. Google's own QPX Express API was retired in 2018 and is no longer available. The RapidAPI free tier is not affiliated with or endorsed by Google; it is an independent API that reads the public Google Flights site live at request time. Retrieved 2026-09-01: 368 subscribers, 4.2/5 rating on the RapidAPI listing.",
  },
  {
    q: 'Is this an official Google API?',
    a: 'No. FlightPowers is an independent API that reads the public Google Flights site live at request time; it is not affiliated with or endorsed by Google. The fields it returns, including the price band and the low | typical | high verdict, are the values Google shows travellers, passed through as-is.',
  },
  {
    q: 'What data does each flight result include?',
    a: 'Flat JSON per itinerary: price as a display string and a number (price / price_as_number), airline, duration in text and seconds, stop count with per-layover details, local departure and arrival times, a buy_link that reopens the exact itinerary on Google Flights, and Google’s price_insights_low / price_insights_high band with a low | typical | high verdict.',
  },
  {
    q: 'Is the round-trip endpoint really one search?',
    a: 'Yes. POST /roundtrip returns one object per itinerary with total_price, total_duration_seconds, total_stops, and the outbound and return legs already paired, not two one-way responses you have to combine yourself. Each leg takes its own filters.',
  },
  {
    q: 'What happens when a route has no flights?',
    a: 'The response says so explicitly. X-Search-Status: empty means the search completed and Google genuinely has no itineraries. The empty array is the answer. X-Search-Status: degraded means the search did not complete and the empty array says nothing about availability. Opt-in strict: true turns a degraded search into an HTTP 503 instead.',
  },
  {
    q: 'How do I search flexible dates?',
    a: `Two ways. To find the cheapest day, POST /cheapest_dates returns Google Flights' lowest fare for every departure date of a month (or any range up to 61 days), one-way or a round trip of N nights, as one request. For full fares on every date (airlines, stops, booking links), send one request per date in parallel: “3 to 5 nights, JFK to Paris or Prague, anywhere in May” is 31 dates × 3 durations × 2 destinations = 186 requests, and the per-minute rate limits (${PAID.map((p) => `${p.ratePerMinute} on ${planName(p.name)}`).join(', ')}) are sized so that finishes in a burst or two, not a serial loop.`,
  },
  {
    q: 'Is there a flight price calendar API?',
    a: 'Yes: POST /cheapest_dates is a price calendar. Send a route and a month and you get one row per departure date with the lowest fare Google Flights shows for it, plus the cheapest date, billed as one request. The prices are Google’s calendar estimates without flight details, so confirm the date you pick with the one-way or round-trip endpoint.',
  },
  {
    q: 'Do I need a SerpApi key or another scraping subscription?',
    a: 'No. One RapidAPI subscription covers everything on this page. There is no third-party key to bring and no second bill.',
  },
  {
    q: 'How much does the Google Flights API cost?',
    a: `Plans on RapidAPI: a $0 BASIC tier (50 requests/month, hard cap: it verifies your key, it doesn’t evaluate), then ${PAID.map((p) => `$${p.priceMonthly}`).join(', ')} per month for ${PAID.map((p) => p.quota.toLocaleString('en-US')).join(', ')} requests. Every plan includes both endpoints and every response field.`,
  },
  {
    q: 'How fast is a search?',
    a: 'Results are scanned live against Google Flights at request time, not served from a cache, so response time tracks route complexity. Dense routes with many connections take longer than trunk routes, and a search that has to retry an unreadable page takes longer still. Set a generous client timeout.',
  },
];

/**
 * Two rows of the captured JFK→CUN one-way response, trimmed to the fields
 * every flight result carries. Built from the fixture so it cannot drift.
 */
const FLIGHTS_EXCERPT = JSON.stringify(
  FIXTURES.onewayJfkCun.data.slice(0, 2).map((f) => ({
    from_airport: f.from_airport,
    to_airport: f.to_airport,
    departure_date: f.departure_date,
    airline: f.airline,
    price: f.price,
    price_as_number: f.price_as_number,
    duration: f.duration,
    stops: f.stops,
    price_insights_low: f.price_insights_low,
    price_insights_high: f.price_insights_high,
    price_range_in_relation_to_other_periods: f.price_range_in_relation_to_other_periods,
  })),
  null,
  2
);

export default function FlightsApiHubPage() {
  const fx = FIXTURES.onewayJfkCun;

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          // @id, name, url, provider and the priced offers from lib/pricing.ts
          ...apiNode('flights'),
          description:
            'REST API over live Google Flights results: one-way and paired round-trip search, Google\u2019s price_insights band with a low | typical | high verdict when Google shows one, and X-Search-Status headers that make an empty result unambiguous.',
          documentation: `${SITE.url}/flights-api`,
          termsOfService: `${SITE.url}/terms`,
          potentialAction: {
            '@type': 'ConsumeAction',
            target: { '@type': 'EntryPoint', urlTemplate: `https://${SITE.apiHost}/v1/flights/oneway`, httpMethod: 'POST', contentType: 'application/json' },
          },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Google Flights API',
          url: `${SITE.url}/flights-api`,
          description:
            'Live Google Flights fares as flat JSON: one-way and round-trip search with price insights, honest search-status headers, and parallel date scans.',
          dateModified: '2026-11-17',
          hasPart: ENDPOINT_PAGES.map((p) => ({
            '@type': 'WebPage',
            name: p.label,
            url: `${SITE.url}${p.href}`,
          })),
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
            { '@type': 'ListItem', position: 2, name: 'Flights API', item: `${SITE.url}/flights-api` },
          ],
        }}
      />

      <Container className="pt-10 sm:pt-14">
        <Breadcrumbs trail={[{ href: '/', label: 'Home' }, { href: '/flights-api', label: 'Flights API' }]} />
      </Container>

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 hero-glow" aria-hidden="true" />
        <Container className="relative pt-8 sm:pt-12 pb-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
            <div>
              <p className="eyebrow">Google Flights API</p>
              <h1 className="mt-4 text-[2.25rem] sm:text-[3.25rem] leading-[1.05] font-semibold">
                Google Flights API for live <span className="text-signal-500">flight prices</span>
              </h1>
              {/* The citation chunk: name, what it returns, the price, best for. Every
                  number is from lib/pricing.ts; the SerpApi line is the sanctioned one. */}
              <p className="lede mt-5">
                FlightPowers is a flights API for developers and AI agents: live Google Flights fares with Google&apos;s
                low/typical/high price band and a round trip priced as one request, over REST, MCP and n8n on one RapidAPI
                key. Free tier of {FLIGHT_PLANS[0]!.quota} searches, PRO ${FLIGHT_PLANS[1]!.priceMonthly} for{' '}
                {FLIGHT_PLANS[1]!.quota.toLocaleString('en-US')}. Best for price tracking, date scans and AI agents; no
                booking.
              </p>
              <p className="mt-3 text-[15px] text-ink-400 leading-relaxed">
                Also called a flight price API, airfare API or flight search API. PRO is about a sixth of SerpApi&apos;s price
                per search (their cheapest plan is $25 for 1,000).
              </p>
              <div className="mt-7">
                <CheckBullets
                  items={[
                    <>
                      <code className="font-mono text-[13px] text-signal-400">POST /oneway</code> and{' '}
                      <code className="font-mono text-[13px] text-signal-400">POST /roundtrip</code>: round-trips come back as
                      paired itineraries, not stapled legs
                    </>,
                    <>
                      <code className="font-mono text-[13px] text-signal-400">price_insights_low / high</code> + Google&apos;s
                      verdict when Google shows one, on every plan
                    </>,
                    <>
                      <code className="font-mono text-[13px] text-signal-400">X-Search-Status</code> separates &quot;no
                      flights&quot; from &quot;the search failed&quot;
                    </>,
                  ]}
                />
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Cta href={rapidApiPricingUrl('flights', 'endpoint')} external variant="primary">
                  Get a key on RapidAPI →
                </Cta>
                <Cta href="/tools/flight-price-checker" variant="ghost">
                  Try it for free
                </Cta>
              </div>
              <p className="mt-4 font-mono text-[12px] text-ink-500">
                Free tier on RapidAPI. No card to try.{' '}
                <Link href="/pricing" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  See every plan
                </Link>
              </p>
            </div>

            <ExecuteWidget
              title="POST /api/google_flights/oneway/v1"
              tool="flights-hub-execute"
              capturedAt={fx.captured_at}
              requestText={JSON.stringify(fx.request.body, null, 2)}
              responseText={JSON.stringify(fx.data.slice(0, 2), null, 2)}
              headers={fx.headers}
            />
          </div>
        </Container>
      </div>

      <ResponseChunk
        title="What the FlightPowers Google Flights API returns"
        answer={
          <>
            Two endpoints, <Mono>POST /v1/flights/oneway</Mono> and <Mono>POST /v1/flights/roundtrip</Mono>, on{' '}
            <Mono>api.flightpowers.com</Mono>, or the same two as{' '}
            <Mono>/api/google_flights/oneway/v1</Mono> and <Mono>/api/google_flights/roundtrip/v1</Mono> on{' '}
            <Mono>google-flights-live-api.p.rapidapi.com</Mono> with a RapidAPI key. Both take IATA codes and{' '}
            <code className="field">YYYY-MM-DD</code> dates and return flat JSON: live Google Flights fares with a
            booking link, plus Google&apos;s own price band and a low | typical | high verdict when Google shows one.
          </>
        }
        excerptLabel={`JFK → CUN one-way · first 2 of ${FIXTURES.onewayJfkCun.data.length} results, trimmed · captured ${FIXTURES.onewayJfkCun.captured_at}`}
        excerpt={FLIGHTS_EXCERPT}
        valueHeading="First row"
        fields={[
          {
            name: 'price / price_as_number',
            type: 'string · number',
            meaning: 'The fare as a display string and as a sortable number. On a round trip the same pair is total_price / total_price_as_number, for the whole paired itinerary.',
            value: `${FIXTURES.onewayJfkCun.data[0]!.price} · ${FIXTURES.onewayJfkCun.data[0]!.price_as_number}`,
          },
          {
            name: 'price_insights_low / price_insights_high',
            type: 'number | null',
            meaning: "Google's own usual price range for this route and these dates. Null when Google publishes no band.",
            value: `${FIXTURES.onewayJfkCun.data[0]!.price_insights_low} – ${FIXTURES.onewayJfkCun.data[0]!.price_insights_high}`,
          },
          {
            name: 'price_range_in_relation_to_other_periods',
            type: '"low" | "typical" | "high" | null',
            meaning: "Google's verdict on this fare against that band. It rides on the round-trip pair too, so one request judges a whole trip.",
            value: <VerdictBadge verdict={FIXTURES.onewayJfkCun.data[0]!.price_range_in_relation_to_other_periods} />,
          },
          {
            name: 'airline · duration · stops',
            type: 'string · string · int',
            meaning: (
              <>
                Carrier, flying time (also as <code className="field">duration_seconds</code>) and stop count, with{' '}
                <code className="field">stops_info</code> per layover.
              </>
            ),
            value: `${FIXTURES.onewayJfkCun.data[0]!.airline} · ${FIXTURES.onewayJfkCun.data[0]!.duration} · ${FIXTURES.onewayJfkCun.data[0]!.stops}`,
          },
          {
            name: 'buy_link',
            type: 'string',
            meaning: 'Reopens that exact itinerary on Google Flights, in the currency you requested.',
            value: 'google.com/travel/flights?tfs=…',
          },
          {
            name: 'X-Search-Status',
            type: '"ok" | "empty" | "partial" | "degraded"',
            meaning: 'A response header, not a body field: it separates a real empty result from a search that did not complete.',
            value: FIXTURES.onewayJfkCun.headers!['x-search-status']!,
          },
        ]}
        notes={[
          <>
            Airports come back as <code className="field">&quot;City (IATA)&quot;</code> display strings. A round trip is
            one request, not two: the return-leg fan-out happens inside the API and bills as a single call.
          </>,
          <>
            Rate limits are {COUNTS.flightsRateLimits} requests/minute on the paid plans, which is what makes a
            month-long{' '}
            <Link href="/flights-api/parallel-date-scan" className="text-signal-400 hover:text-signal-300">
              parallel date scan
            </Link>{' '}
            finish in one burst.
          </>,
        ]}
      />

      <Section>
        <div className="max-w-3xl space-y-8">
          <div>
            <h2 className="text-[1.5rem] sm:text-3xl font-semibold">Is there a free API for flights?</h2>
            <p className="mt-3 text-[15px] text-ink-300 leading-relaxed">
              Yes, with limits: the BASIC plan on RapidAPI is {FLIGHT_PLANS[0]!.quota} searches a month at $0 with no card,
              and the free, ad-supported{' '}
              <Link href="/mcp" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                MCP server
              </Link>{' '}
              gives 50 searches a day (250 a month) with a Google sign-in; PRO is ${FLIGHT_PLANS[1]!.priceMonthly} for{' '}
              {FLIGHT_PLANS[1]!.quota.toLocaleString('en-US')}.
            </p>
          </div>
          <div>
            <h2 className="text-[1.5rem] sm:text-3xl font-semibold">Is Google Flights API free?</h2>
            <p className="mt-3 text-[15px] text-ink-300 leading-relaxed">
              Google has no public flights API (QPX Express closed in 2018); this is an independent API that reads Google
              Flights live at request time, and its free tier is {FLIGHT_PLANS[0]!.quota} searches a month.
            </p>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="The endpoints"
          title="Two endpoints, five things worth a page each"
          lede="Every plan gets all of it. You only ever choose volume and rate limit."
        />
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENDPOINT_PAGES.map((p) => (
            <Link key={p.href} href={p.href} className="rounded-2xl border rule bg-ink-900/50 p-5 hover:border-ink-500 transition-colors">
              <p className="font-mono text-[11px] text-signal-500">{p.method}</p>
              <p className="mt-1.5 text-[15.5px] font-semibold text-ink-100">{p.label}</p>
              <p className="mt-1.5 text-[13.5px] text-ink-400 leading-relaxed">{p.sub}</p>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-[14.5px] text-ink-400">
          After hotel data instead? The{' '}
          <Link href="/hotels-api" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            Booking.com Hotels API docs
          </Link>{' '}
          are documented to the same depth: destination search, name lookup, room-level pricing and geo-pricing.
        </p>
        <p className="mt-3 text-[14.5px] text-ink-400">
          Calling it from code? The official clients wrap every endpoint here:{' '}
          <code className="field">npm install flightpowers</code> or <code className="field">pip install flightpowers</code>,
          documented on the{' '}
          <Link href="/docs/sdks" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            SDKs page
          </Link>
          .
        </p>
      </Section>

      <Section>
        <SectionHead
          eyebrow="POST /api/google_flights/oneway/v1"
          title="One-way: the full request surface"
          lede="Three required fields; everything else narrows the search. The dedicated one-way page covers each response field too."
        />
        <div className="mt-8 max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-signal-500">Required</p>
          <div className="mt-2">
            <FieldRow name="departure_date" type="string">
              The travel date as <code className="field">YYYY-MM-DD</code>.
            </FieldRow>
            <FieldRow name="from_airport" type="string">
              Origin IATA code. New York is <code className="field">JFK</code>.
            </FieldRow>
            <FieldRow name="to_airport" type="string">
              Destination IATA code.
            </FieldRow>
          </div>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-signal-500">Optional · filtering</p>
          <div className="mt-2">
            <FieldRow name="max_stops" type="int">
              Maximum stops per itinerary. <code className="field">0</code> for nonstop only.
            </FieldRow>
            <FieldRow name="airline_codes / exclude_airline_codes" type="string[]">
              Restrict results to these carriers, or keep everything except them.
            </FieldRow>
            <FieldRow name="departure_time_min / _max, arrival_time_min / _max" type="int 0–23">
              Hour-of-day windows for departure and arrival: <code className="field">8</code> means 08:00, and{' '}
              <code className="field">&quot;08:00&quot;</code> works too.
            </FieldRow>
            <FieldRow name="max_price" type="int">
              Upper bound on the fare, in the requested currency.
            </FieldRow>
            <FieldRow name="seat_type" type="int">
              Cabin: <code className="field">1</code> Economy, <code className="field">2</code> Premium economy,{' '}
              <code className="field">3</code> Business, <code className="field">4</code> First.
            </FieldRow>
          </div>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-signal-500">Optional · shape &amp; behavior</p>
          <div className="mt-2">
            <FieldRow name="sort_type" type='"Overall" | "Price" | "Duration"'>
              Default <code className="field">Overall</code>. Note that <code className="field">&quot;Price&quot;</code> reflects
              Google&apos;s own ordering, not a strict sort. Sort locally on <code className="field">price_as_number</code> for
              exact price order.
            </FieldRow>
            <FieldRow name="passengers" type="int[]">
              Passenger mix: <code className="field">1</code> adult, <code className="field">2</code> child,{' '}
              <code className="field">3</code> infant on lap, <code className="field">4</code> infant in seat.
            </FieldRow>
            <FieldRow name="currency" type="string">
              Defaults to <code className="field">USD</code>.
            </FieldRow>
            <FieldRow name="limit" type="int">
              Maximum results returned. Defaults to <code className="field">10</code>.
            </FieldRow>
            <FieldRow name="strict" type="bool">
              Opt-in, default <code className="field">false</code>: a search that did not complete returns HTTP 503 instead of an
              empty array. Details on the <Link href="/flights-api/search-status" className="text-signal-400 underline underline-offset-4">search-status page</Link>.
            </FieldRow>
            <FieldRow name="use_ext_proxy" type="bool">
              Default <code className="field">true</code>: routes through a residential proxy to reduce blocks. Set{' '}
              <code className="field">false</code> for lower latency on easy routes.
            </FieldRow>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="POST /api/google_flights/roundtrip/v1"
          title="Round-trip: same controls, split per leg"
          lede="Four required fields, and every one-way filter exists twice: once for the outbound, once for the return."
        />
        <div className="mt-8 max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-signal-500">Required</p>
          <div className="mt-2">
            <FieldRow name="departure_date / return_date" type="string">
              Both travel dates, <code className="field">YYYY-MM-DD</code>.
            </FieldRow>
            <FieldRow name="from_airport / to_airport" type="string">
              IATA codes, as on one-way.
            </FieldRow>
          </div>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-signal-500">Optional · per leg</p>
          <div className="mt-2">
            <FieldRow name="max_departure_stops / max_return_stops" type="int">
              Stop limits set independently. Nonstop out, one stop back is a valid ask.
            </FieldRow>
            <FieldRow name="departure_airline_codes / return_airline_codes" type="string[]">
              Per-leg carrier restrictions, with matching <code className="field">_exclude_</code> variants for both legs.
            </FieldRow>
            <FieldRow name="departure_* / return_* time windows" type="int 0–23">
              <code className="field">departure_departure_time_min/_max</code>,{' '}
              <code className="field">departure_arrival_time_min/_max</code>, and the{' '}
              <code className="field">return_</code>-prefixed equivalents.
            </FieldRow>
          </div>
          <p className="mt-4 text-[13.5px] text-ink-500">
            There is no <code className="field">max_stops</code> field here: on the RapidAPI endpoints use{' '}
            <code className="field">max_departure_stops</code> / <code className="field">max_return_stops</code>. It is
            accepted as a convenience alias only when calling through{' '}
            <Link href="/integrations/api" className="text-signal-400 underline underline-offset-4">
              api.flightpowers.com
            </Link>
            .
          </p>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-signal-500">Optional · shared</p>
          <div className="mt-2">
            <FieldRow name="sort_type · currency · max_price · seat_type · passengers · limit · strict · use_ext_proxy">
              Exactly as on one-way, applied to the paired search as a whole.
            </FieldRow>
            <FieldRow name="returns_per_outbound" type="int 1–5">
              How many return flights to pair with each outbound flight, 1 to 5. Defaults to{' '}
              <code className="field">2</code>. The paired itineraries are ranked together and{' '}
              <code className="field">limit</code> still caps how many come back. <code className="field">limit</code> also
              sets how many outbound flights are searched (one return lookup each), so a higher{' '}
              <code className="field">limit</code> is slower. With the default <code className="field">limit</code>,{' '}
              <code className="field">5</code> means the 10 results are the best of up to 50 pairings instead of 20. Not
              applied to results that come from the fallback source (<code className="field">X-Search-Fallback: used</code>{' '}
              without <code className="field">X-Search-Notes: upstream_no_render</code>). Must be a whole number from 1 to 5
              (<code className="field">null</code> is rejected).
            </FieldRow>
          </div>
          <div className="mt-8">
            <Cta href="/flights-api/round-trip" variant="ghost">
              The full round-trip page →
            </Cta>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Why this one"
          title="Common gaps in other Google Flights APIs"
          lede="Each row is a failure mode this API was designed against, and every right-hand answer is provable on the pages above, not adjectives."
        />
        <div className="mt-8 scroll-x rounded-2xl border rule">
          <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-ink-500 bg-ink-900/80">
                <th className="px-4 py-3 font-normal">The problem</th>
                <th className="px-4 py-3 font-normal">How this API handles it</th>
              </tr>
            </thead>
            <tbody>
              {GAPS.map((g) => (
                <tr key={g.problem} className="border-t rule align-top">
                  <td className="px-4 py-3.5 text-ink-300">{g.problem}</td>
                  <td className="px-4 py-3.5 text-ink-200">{g.answer}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Pricing" title="Every plan gets every endpoint" />
        <div className="mt-8">
          <PricingTable api="flights" plans={FLIGHT_PLANS} medium="endpoint" />
        </div>
        <p className="mt-3 text-[13.5px] text-ink-400 leading-relaxed">{RENEWAL_LINE}</p>
        <p className="mt-6 text-[14.5px] text-ink-400">
          Need hotels too? The{' '}
          <Link href="/pricing" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            pricing page
          </Link>{' '}
          puts the flights, Booking.com, Airbnb and Google Hotels plans side by side.
        </p>
      </Section>

      <Section>
        <FaqSection items={faq} />
      </Section>

      <Section>
        <SectionHead eyebrow="Keep going" title="Related" />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/hotels-api', label: 'Hotels API', sub: 'Booking.com rates, with per-country pricing' },
            { href: '/tools/flight-price-checker', label: 'Flight price checker', sub: 'Try the API free, no signup' },
            { href: '/mcp', label: 'MCP servers', sub: 'The same data, one URL for your agent' },
            { href: '/compare', label: 'Compare', sub: 'vs SerpApi, Duffel, HasData and more, with dates' },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="rounded-2xl border rule bg-ink-900/50 p-5 hover:border-ink-500 transition-colors">
              <p className="text-[15px] font-semibold text-ink-100">{l.label}</p>
              <p className="mt-1 text-[13px] text-ink-400">{l.sub}</p>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-ink-400 leading-relaxed">
          Moving off Amadeus Self-Service (closed July 17, 2026)? The options you can still get a key for are in{' '}
          <Link href="/guides/amadeus-self-service-alternatives" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            Amadeus Self-Service alternatives
          </Link>
          . Writing Python? The requests version is{' '}
          <Link href="/guides/google-flights-prices-python" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            How to get Google Flights prices with Python
          </Link>
          , and the browser version, with where it stops paying for itself, is{' '}
          <Link href="/guides/scrape-google-flights-python" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            the Google Flights scraper in Python
          </Link>
          .
        </p>
      </Section>

      <Section bordered={false} className="!pt-4">
        <CtaBand
          medium="endpoint"
          title="Fares with Google's verdict, from one subscription"
          body="Live Google Flights data: a booking link on every result, plus the price band and verdict when Google shows one."
        />
      </Section>
    </>
  );
}
