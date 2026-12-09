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
  Details,
  FaqSection,
  FieldRow,
  JsonLd,
  Section,
  SectionHead,
  type Faq,
} from '@/components/ui';
import { FIXTURES } from '@/lib/fixtures';
import { AIRBNB_PLANS, HOTEL_PLANS } from '@/lib/pricing';

const AIRBNB_BASIC = AIRBNB_PLANS.find((p) => p.name === 'BASIC')!;
const AIRBNB_PRO = AIRBNB_PLANS.find((p) => p.name === 'PRO')!;
import { COUNTS, SITE, rapidApiPricingUrl } from '@/lib/site';
import { apiNode } from '@/lib/schema-offers';

// The head term first ("hotels API"), the source second; title.absolute keeps
// the template's " · FlightPowers" suffix off so the tag stays under 60 chars.
// 2026-10-18 (double-down plan item 2): the page sits at position 11.9 with 10
// clicks in 28 days and ranks for "booking.com api pricing", so the <title> now
// carries the PRO price (from lib/pricing.ts). The og card keeps the literal
// title so the share card stays prerendered (src/app/og/titles.ts).
// 2026-11-17 (SEO quick wins, GSC 28 days to 11-17): position 12.1 on 773
// impressions; the buyer queries are 'hotel price api' (84 impressions, position
// 26.5), 'booking api' (71, 36.1), 'hotel search api' (43, 41.5), 'hotel prices api'
// (39, 28.2) and 'booking.com api' (25, 28.3). Title and H1 now say "hotel price
// API" next to Booking.com.
const HOTELS_PRO = HOTEL_PLANS.find((p) => p.name === 'PRO')!;
export const metadata: Metadata = {
  ...withOg({
    title: 'Booking.com hotel price API: live rates by destination or name',
    description: `Hotel price API over live Booking.com: rates by destination or hotel name, proxy_country to price a stay from any country, 24 filters. PRO $${HOTELS_PRO.priceMonthly} for ${HOTELS_PRO.quota.toLocaleString('en-US')}.`,
    alternates: { canonical: '/hotels-api' },
  }),
  title: {
    absolute: `Booking.com hotel price API: live rates, $${HOTELS_PRO.priceMonthly} for ${HOTELS_PRO.quota.toLocaleString('en-US')}`,
  },
};

export const dynamic = 'force-static';

const ENDPOINTS = [
  {
    href: '/hotels-api/search',
    method: 'POST /search',
    label: 'Destination search',
    sub: 'Free-text destination and dates in; ranked properties with live prices, review scores, room types and booking links out.',
  },
  {
    href: '/hotels-api/by-name',
    method: 'POST /hotel_by_name',
    label: 'Hotel by name',
    sub: 'The name a human would type. Name resolution included: no property-ID step before you can ask anything.',
  },
  {
    href: '/hotels-api/geo-pricing',
    method: 'proxy_country · every endpoint',
    label: 'Geo-pricing & rate parity',
    sub: 'Price the same room from any market through a residential proxy. The page for revenue managers and BI teams.',
  },
  {
    href: '/hotels-api/bulk',
    method: 'POST /hotel + /resolve',
    label: 'Competitive-set tracking',
    sub: 'Resolve a name to its Booking.com ID once, then pull the full room-by-room list on a schedule.',
  },
];

const FILTER_CATEGORIES: { category: string; filters: string[] }[] = [
  { category: 'Cancellation', filters: ['free_cancellation'] },
  {
    category: 'Meals',
    filters: ['breakfast_included', 'breakfast_and_lunch', 'breakfast_and_dinner', 'all_meals_included', 'all_inclusive'],
  },
  { category: 'Facilities', filters: ['free_wifi', 'swimming_pool', 'gym', 'parking', 'front_desk_24h'] },
  { category: 'Review score', filters: ['review_score_7', 'review_score_8', 'review_score_9'] },
  { category: 'Room facilities', filters: ['private_bathroom', 'air_conditioning'] },
  { category: 'Property rating', filters: ['stars_3', 'stars_4', 'stars_5'] },
  { category: 'Travel group', filters: ['pets_allowed', 'adults_only'] },
  { category: 'Activities', filters: ['sauna'] },
  { category: 'Guest reviews', filters: ['very_good_breakfast'] },
  { category: 'Payment', filters: ['accepts_online_payment'] },
];

const GAPS: { problem: string; answer: string }[] = [
  {
    problem: 'You need an internal property ID before you can ask anything',
    answer: '/hotel_by_name accepts the name a human would type',
  },
  {
    problem: 'One price per hotel, no room breakdown',
    answer: '/hotel returns every room with its type, meal plan, capacity and price',
  },
  {
    problem: 'Prices are cached and drift from what the guest sees',
    answer: 'Every request is live against Booking.com',
  },
  {
    problem: 'No way to see market-specific pricing',
    answer: 'proxy_country routes through a residential proxy in any country',
  },
  {
    problem: 'A thin slice of the site’s filters',
    answer: `${COUNTS.hotelFilters} filters plus budget_per_night, matching the Booking.com UI`,
  },
  {
    problem: 'Errors and sold-out come back in different shapes',
    answer: 'Consistent available: false plus nulls, so parsing never branches',
  },
];

const faq: Faq[] = [
  {
    q: 'Are prices cached?',
    a: 'No: FlightPowers fetches every rate from Booking.com live at request time, so the rate that comes back is the rate a guest would be quoted at that moment. The honest trade-off: response time tracks how much work Booking.com has to do for the query.',
  },
  {
    q: 'What does proxy_country do?',
    a: 'Every FlightPowers hotels endpoint accepts proxy_country, a two-letter lowercase country code ("us", "de", "il"). The request routes through a residential proxy in that country, so you see the rates Booking.com quotes that market. Leave it out and the request goes through the global residential pool.',
  },
  {
    q: 'Which endpoint do I start with?',
    a: 'On FlightPowers, POST /search for a destination, POST /hotel_by_name for one property by its name (resolution included), and POST /resolve followed by POST /hotel when you want the full room-by-room list for a property you check repeatedly.',
  },
  {
    q: 'What fields does /search require?',
    a: 'FlightPowers /search requires destination (free text: "Paris", "Tokyo Shibuya"), checkin_date, and checkout_date in YYYY-MM-DD. Note the field is destination, not location. Sending location returns a 400 with a clear message naming the fields it needs.',
  },
  {
    q: 'How do sold-out and not-found come back?',
    a: 'FlightPowers /hotel_by_name returns a sold-out or unknown hotel in the same response shape, with "available": false and nulls in the price fields, so your parser never has to branch on an error format.',
  },
  {
    q: 'Is there an official Booking.com API?',
    a: 'Yes, but behind an agreement: Booking.com’s Demand API is for Managed Affiliate Partners, and its Connectivity APIs are for software that manages properties on Booking.com. FlightPowers is not affiliated with Booking.com; it reads live Booking.com rates at request time and returns them as JSON on a RapidAPI key, with no partner contract. It is a hotel price API, not a booking engine: it cannot make reservations.',
  },
  {
    q: 'What does the free tier include?',
    a: `The FlightPowers free BASIC plan includes every endpoint, ${HOTEL_PLANS[0]!.quota} requests per month, hard cap. That verifies your key and your integration, not data quality at volume; for more free searches, the free MCP server with ads gives 50 a day after a Google sign-in (no proxy_country there). PRO is $${HOTEL_PLANS[1]!.priceMonthly} for ${HOTEL_PLANS[1]!.quota.toLocaleString('en-US')} a month on RapidAPI.`,
  },
];

/**
 * The captured Lisbon /search response, trimmed to two properties and to the
 * fields the table below documents. Built from the fixture so it cannot drift.
 */
const HOTELS_EXCERPT = (() => {
  const d = FIXTURES.hotelSearchLisbon.data;
  return JSON.stringify(
    {
      destination: d.destination,
      checkin_date: d.checkin_date,
      checkout_date: d.checkout_date,
      applied_filters: d.applied_filters,
      properties: d.properties.slice(0, 2).map((h) => ({
        name: h.name,
        price_string: h.price_string,
        price: h.price,
        review_score: h.review_score,
        review_count: h.review_count,
        room_type: h.room_type,
        nights: h.nights,
      })),
    },
    null,
    2
  );
})();

export default function HotelsApiHubPage() {
  const fx = FIXTURES.hotelSearchLisbon;
  const preview = { ...fx.data, properties: fx.data.properties.slice(0, 2) };

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
            { '@type': 'ListItem', position: 2, name: 'Hotels API', item: `${SITE.url}/hotels-api` },
          ],
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          // @id, name, url, provider and the priced offers from lib/pricing.ts
          ...apiNode('hotels'),
          description:
            'REST API over live Booking.com prices: destination search with 24 filters, hotel lookup by name, room-level pricing, and proxy_country for querying the same property from different markets (rate-parity and geo-pricing monitoring).',
          documentation: `${SITE.url}/hotels-api`,
          termsOfService: `${SITE.url}/terms`,
          potentialAction: {
            '@type': 'ConsumeAction',
            target: { '@type': 'EntryPoint', urlTemplate: `https://${SITE.apiHost}/v1/hotels/search`, httpMethod: 'POST', contentType: 'application/json' },
          },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Booking.com Hotels API',
          description:
            'Live Booking.com hotel prices over REST: destination search, name-based lookup, room-level pricing, and per-market pricing via proxy_country.',
          url: `${SITE.url}/hotels-api`,
          dateModified: '2026-11-17',
          hasPart: ENDPOINTS.map((e) => ({
            '@type': 'WebPage',
            name: e.label,
            url: `${SITE.url}${e.href}`,
          })),
        }}
      />

      <Container className="pt-10 sm:pt-14">
        <Breadcrumbs trail={[{ href: '/', label: 'Home' }, { href: '/hotels-api', label: 'Hotels API' }]} />
      </Container>

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 hero-glow" aria-hidden="true" />
        <Container className="relative pt-8 sm:pt-12 pb-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
            <div>
              <p className="eyebrow">Booking.com Hotels API</p>
              <h1 className="mt-4 text-[2.25rem] sm:text-[3.25rem] leading-[1.05] font-semibold">
                Hotel price API for live <span className="text-signal-500">Booking.com rates</span>
              </h1>
              {/* The citation chunk: name, what it returns, the price, best for. Every
                  number is from lib/pricing.ts. A data API, not a booking engine: the
                  "booking api" query mostly means reservations, and this says so. */}
              <p className="lede mt-5">
                Live Booking.com room rates by destination or hotel name, for developers and AI agents, over REST and MCP on
                one RapidAPI key. Hotel data, not a booking engine.
              </p>
              <div className="mt-7">
                <CheckBullets
                  items={[
                    <>Live at request time: nothing is served from a cache</>,
                    <>
                      <code className="font-mono text-[13px] text-signal-400">proxy_country</code>: price the same room as seen
                      from another country
                    </>,
                    <>
                      <code className="font-mono text-[13px] text-signal-400">/hotel_by_name</code> takes the name a human would
                      type, no property IDs first
                    </>,
                  ]}
                />
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Cta href={rapidApiPricingUrl('hotels', 'endpoint')} external variant="primary">
                  Get a key on RapidAPI →
                </Cta>
                <Cta href="/hotels-api/geo-pricing" variant="ghost">
                  See geo-pricing
                </Cta>
              </div>
              <p className="mt-4 font-mono text-[12px] text-ink-500">
                PRO ${HOTELS_PRO.priceMonthly} a month for {HOTELS_PRO.quota.toLocaleString('en-US')} searches. {HOTEL_PLANS[0]!.quota} free
                searches a month on RapidAPI, no card to try.{' '}
                <Link href="/pricing" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  See every plan
                </Link>
              </p>
            </div>

            <ExecuteWidget
              title="POST /search · booking-live-api"
              tool="hotels-hub-execute"
              capturedAt={fx.captured_at}
              requestText={JSON.stringify(fx.request.body, null, 2)}
              responseText={JSON.stringify(preview, null, 2)}
              headers={fx.headers}
            />
          </div>
        </Container>
      </div>

      <Section>
        <Details summary="What the API returns" hint="response fields with captured values, and notes on caching and proxy_country">
      <ResponseChunk
        title="What the FlightPowers Booking.com Hotels API returns"
        answer={
          <>
            <Mono>POST /v1/hotels/search</Mono> takes a free-text destination and dates;{' '}
            <Mono>POST /v1/hotels/by-name</Mono> takes the name a person would type and resolves it for you. Both live
            on <Mono>api.flightpowers.com</Mono>, and are <Mono>/search</Mono> and <Mono>/hotel_by_name</Mono> on{' '}
            <Mono>booking-live-api.p.rapidapi.com</Mono> with a RapidAPI key. Every response carries live Booking.com
            rates for the whole stay, review score and count, room type, the property&apos;s latitude and longitude, and a
            booking link. Every endpoint also takes{' '}
            <code className="field">proxy_country</code>.
          </>
        }
        excerptLabel={`POST /search · Lisbon, ${FIXTURES.hotelSearchLisbon.data.checkin_date} → ${FIXTURES.hotelSearchLisbon.data.checkout_date} · 2 of ${FIXTURES.hotelSearchLisbon.data.properties.length} properties, trimmed · captured ${FIXTURES.hotelSearchLisbon.captured_at}`}
        excerpt={HOTELS_EXCERPT}
        valueHeading="First property"
        fields={[
          {
            name: 'destination',
            type: 'string (request)',
            meaning: (
              <>
                Free text: a city, a district, or a hotel name. The field is{' '}
                <code className="field">destination</code>; <code className="field">location</code> is rejected with a
                400.
              </>
            ),
            value: FIXTURES.hotelSearchLisbon.data.destination,
          },
          {
            name: 'price / price_string',
            type: 'number · string',
            meaning: (
              <>
                The total for the stay, not per night, in the currency you asked for. Divide by{' '}
                <code className="field">nights</code> for a nightly rate.
              </>
            ),
            value: `${fx.data.properties[0]!.price} · ${fx.data.properties[0]!.price_string}`,
          },
          {
            name: 'nights',
            type: 'number',
            meaning: 'Length of the stay the price covers, echoed back on every property.',
            value: String(fx.data.properties[0]!.nights),
          },
          {
            name: 'review_score / review_count',
            type: 'number · number',
            meaning: "Booking.com's score out of 10 and how many reviews it rests on. Either can be null on a property with too few.",
            value: `${fx.data.properties[0]!.review_score} · ${fx.data.properties[0]!.review_count}`,
          },
          {
            name: 'room_type',
            type: 'string',
            meaning: 'The exact room the price belongs to. It is what makes two quotes comparable at all, across properties or across markets.',
            value: fx.data.properties[0]!.room_type,
          },
          {
            name: 'latitude / longitude',
            type: 'number | null · number | null',
            meaning:
              "Where the property sits on the map, WGS84 decimal, from Booking.com's own data (Hotel Sant'Angelo in Rome: 41.9057575, 12.4724811). Null when Booking.com publishes no position. Enough to plot stays on a map or keep only the ones within a set distance of a point.",
            value: 'added after this capture',
          },
          {
            name: 'proxy_country',
            type: 'string (request)',
            meaning: 'Two-letter code that routes that one request through a residential proxy in that market, so you see the rate that market is quoted.',
            value: 'optional',
          },
        ]}
        notes={[
          <>
            Nothing is cached. Every search runs against Booking.com at request time, which is also why response time
            tracks how much work the query is. <code className="field">filters</code> takes any of the{' '}
            {COUNTS.hotelFilters} documented values and comes back as <code className="field">applied_filters</code>.
          </>,
          <>
            <code className="field">proxy_country</code> is the one to look at if you price rooms for a living: same
            property, same dates, one field changed, and you can see what each market is quoted. That is{' '}
            <Link href="/hotels-api/geo-pricing" className="text-signal-400 hover:text-signal-300">
              rate-parity and geo-pricing monitoring
            </Link>
            , and it needs repeat sampling per market before a gap counts as real.
          </>,
        ]}
      />
        </Details>
      </Section>

      <Section>
        <Details summary="Quick answers" hint="finding hotel prices by API, and which hotel APIs are free">
        <div className="max-w-3xl space-y-8">
          <div>
            <h2 className="text-[1.5rem] sm:text-3xl font-semibold">Is there an API that can find hotel prices?</h2>
            <p className="mt-3 text-[15px] text-ink-300 leading-relaxed">
              Yes: FlightPowers&apos; hotels API returns live Booking.com rates for a destination and dates with{' '}
              <code className="field">POST /search</code>, and for one property with{' '}
              <code className="field">POST /hotel_by_name</code>, each with room type, review score, the property&apos;s
              coordinates and a booking link.
            </p>
          </div>
          <div>
            <h2 className="text-[1.5rem] sm:text-3xl font-semibold">Which hotel APIs are free to use?</h2>
            <p className="mt-3 text-[15px] text-ink-300 leading-relaxed">
              FlightPowers&apos; hotels API has a free BASIC plan: {HOTEL_PLANS[0]!.quota} searches a month on RapidAPI, no card.
              The free{' '}
              <Link href="/tools#free-mcp" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                MCP server with ads
              </Link>{' '}
              gives 50 searches a day (250 a month) after a Google sign-in, without the country parameter. PRO is{' '}
              ${HOTEL_PLANS[1]!.priceMonthly} for {HOTEL_PLANS[1]!.quota.toLocaleString('en-US')}. Booking.com&apos;s own
              Demand API is for approved affiliates and its Connectivity API for property systems, so neither is self-serve.
            </p>
          </div>
        </div>
        </Details>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Endpoints"
          title="Four ways in, one subscription"
          lede="Every hotels plan includes every hotels endpoint: you only choose volume and rate limit."
        />
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ENDPOINTS.map((e) => (
            <Link key={e.href} href={e.href} className="rounded-2xl border rule bg-ink-900/50 p-6 hover:border-ink-500 transition-colors">
              <p className="font-mono text-[11px] text-signal-400">{e.method}</p>
              <p className="mt-2 text-[17px] font-semibold text-ink-100">{e.label}</p>
              <p className="mt-1.5 text-[14px] text-ink-400 leading-relaxed">{e.sub}</p>
            </Link>
          ))}
        </div>
        {/* Airbnb is its own listing and subscription, so it sits outside the
            "one subscription" grid above. Numbers from lib/pricing.ts. */}
        <Link
          href="/hotels-api/airbnb"
          className="mt-4 block rounded-2xl border rule bg-ink-900/50 p-6 hover:border-ink-500 transition-colors"
        >
          <p className="font-mono text-[11px] text-signal-400">POST /search · its own listing</p>
          <p className="mt-2 text-[17px] font-semibold text-ink-100">Airbnb Live API</p>
          <p className="mt-1.5 text-[14px] text-ink-400 leading-relaxed">
            Live Airbnb listings for a place and dates, with the stay total and the price per night as numbers. A separate
            RapidAPI subscription: free for {AIRBNB_BASIC.quota} requests a month, PRO ${AIRBNB_PRO.priceMonthly} for{' '}
            {AIRBNB_PRO.quota.toLocaleString('en-US')}.
          </p>
        </Link>
        <div className="mt-6">
        <Details summary="More: Booking.com alternatives, flights, SDKs">
        <p className="text-[14px] text-ink-400 leading-relaxed">
          Not a Booking.com partner?{' '}
          <Link href="/guides/booking-com-api-alternative" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            The Booking.com API alternative
          </Link>{' '}
          covers what the Demand API needs and what this API does instead. How it measures against six other hotel price APIs,
          slow parts included:{' '}
          <Link href="/guides/hotel-rates-api-benchmark-2026" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            the 2026 benchmark
          </Link>
          .
        </p>
        <p className="mt-3 text-[14.5px] text-ink-400">
          After flight data instead? The{' '}
          <Link href="/flights-api" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            Google Flights API docs
          </Link>{' '}
          are documented to the same depth: one-way, round-trip, price insights and search status.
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
        </Details>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Request fields"
          title="The request surface, endpoint by endpoint"
          lede="Dates are always YYYY-MM-DD, and every endpoint accepts proxy_country."
        />
        <div className="mt-8">
        <Details summary="Request fields" hint="required and optional fields for every endpoint">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-wider text-signal-500">POST /search · required</p>
          <div className="mt-2">
            <FieldRow name="destination" type="string">
              Free text: &ldquo;Paris&rdquo;, &ldquo;Tokyo Shibuya&rdquo;. Not <code className="field">location</code>: that
              name 400s, with a message naming the fields it needs.
            </FieldRow>
            <FieldRow name="checkin_date / checkout_date" type="string">
              The stay. Required on every endpoint except <code className="field">/resolve</code>.
            </FieldRow>
          </div>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-signal-500">POST /hotel_by_name · required</p>
          <div className="mt-2">
            <FieldRow name="hotel_name" type="string">
              The name a human would type; <code className="field">area</code> (optional) disambiguates generic names.
            </FieldRow>
          </div>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-signal-500">POST /resolve + POST /hotel · required</p>
          <div className="mt-2">
            <FieldRow name="hotel_name → hotel_booking_id" type="string">
              <code className="field">/resolve</code> takes a name and returns the Booking.com path ID;{' '}
              <code className="field">/hotel</code> takes that ID and returns the room-by-room list.
            </FieldRow>
          </div>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-signal-500">Optional · shared</p>
          <div className="mt-2">
            <FieldRow name="adults / children" type="int">
              Default <code className="field">2</code> / <code className="field">0</code>.
            </FieldRow>
            <FieldRow name="currency" type="string">
              Defaults to <code className="field">USD</code>; prices and links follow it.
            </FieldRow>
            <FieldRow name="proxy_country" type="string">
              Two-letter lowercase code: route the request through a residential proxy in that market. Accepted by every
              endpoint; the{' '}
              <Link href="/hotels-api/geo-pricing" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                geo-pricing page
              </Link>{' '}
              shows a repeat-sampled run and how to read it.
            </FieldRow>
            <FieldRow name="filters · budget_per_night" type="string[] · number">
              <code className="field">/search</code> only: the {COUNTS.hotelFilters} facets below, plus a per-night cap in your
              currency.
            </FieldRow>
            <FieldRow name="free_cancellation" type="boolean">
              <code className="field">/hotel_by_name</code> and <code className="field">/hotel</code>: restrict to refundable
              rates.
            </FieldRow>
          </div>
        </div>
        </Details>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="filters"
          title={`${COUNTS.hotelFilters} filters, matching the Booking.com UI`}
          lede="Pass any of these as a filters array on /search, plus budget_per_night in whatever currency you set."
        />
        <div className="mt-8">
        <Details summary="All filters" hint="grouped by category">
        <div className="scroll-x rounded-2xl border rule">
          <div className="overflow-x-auto rounded-2xl">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-ink-500 bg-ink-900/80">
                <th className="px-4 py-3 font-normal">Category</th>
                <th className="px-4 py-3 font-normal">Filters</th>
              </tr>
            </thead>
            <tbody>
              {FILTER_CATEGORIES.map((c) => (
                <tr key={c.category} className="border-t rule">
                  <td className="px-4 py-3 whitespace-nowrap align-top text-ink-200">{c.category}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {c.filters.map((f) => (
                        <code key={f} className="rounded border rule bg-ink-900 px-2 py-0.5 font-mono text-[12px] text-signal-400">
                          {f}
                        </code>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
        </Details>
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Why this one"
          title="Common gaps in other hotel APIs"
          lede="The problems developers hit with general-purpose hotel data sources, and what this API does about each."
        />
        <div className="mt-8">
        <Details summary="Common gaps and how this API handles them">
        <div className="scroll-x rounded-2xl border rule">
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
                <tr key={g.problem} className="border-t rule">
                  <td className="px-4 py-3.5 align-top text-ink-400">{g.problem}</td>
                  <td className="px-4 py-3.5 align-top text-ink-200">{g.answer}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
        </Details>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Pricing" title="Every plan carries every endpoint" />
        <div className="mt-8">
          <PricingTable api="hotels" plans={HOTEL_PLANS} medium="endpoint" />
        </div>
      </Section>

      <Section>
        <FaqSection collapsible items={faq} />
      </Section>

      <Section>
        <SectionHead eyebrow="Explore more" title="Where to next" />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/flights-api', label: 'Flights API', sub: 'Google Flights fares with a price verdict' },
            { href: '/tools/hotel-price-by-country', label: 'Hotel price by country', sub: 'Free tool: proxy_country in action' },
            { href: '/mcp', label: 'MCP servers', sub: 'The same data for your agent' },
            { href: '/compare', label: 'Compare', sub: 'vs SerpApi, Duffel, Amadeus and more, with dates' },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="rounded-2xl border rule bg-ink-900/50 p-5 hover:border-ink-500 transition-colors">
              <p className="text-[15px] font-semibold text-ink-100">{l.label}</p>
              <p className="mt-1 text-[13px] text-ink-400">{l.sub}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section bordered={false} className="!pt-4">
        <CtaBand
          medium="endpoint"
          api="hotels"
          title="Live Booking.com rates, one key away"
          body="Destination search, name lookup, room-level pricing and per-market rates. One subscription covers every endpoint."
        />
      </Section>
    </>
  );
}
