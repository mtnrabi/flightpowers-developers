import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand } from '@/components/bands';
import { AddToClientButtons } from '@/components/AddToClientButtons';
import { FREE_SERVER_LINE, PAID_TRIAL_LINE } from '@/lib/install-copy';
import {
  CheckBullets,
  Code,
  Container,
  Cta,
  Details,
  FaqSection,
  Feature,
  FieldRow,
  JsonLd,
  Section,
  SectionHead,
  type Faq,
} from '@/components/ui';
import { TASKS } from '@/lib/matrix';
import { COUNTS, LINKS, SITE, rapidApiPricingUrl } from '@/lib/site';
import { ORGANIZATION_ID, aggregateOffer } from '@/lib/schema-offers';

// The head terms ("travel MCP", "flights MCP", "hotel MCP") each appear once in
// the hub text; title.absolute keeps the " · FlightPowers" suffix off.
// 2026-10-18 review round: the title and H1 stay the hub's. 'google flights mcp'
// averages 10.9 while /mcp sits at 11.8, so a better-ranked page already holds
// the query, most likely /mcp/google-flights (built for it on 10-06). Retitling
// the hub would compete with it; the hero links that page with the query as
// its anchor text instead. The literal title also keeps the share card
// prerendered (src/app/og/titles.ts reads quoted literals only).
export const metadata: Metadata = {
  ...withOg({
    title: 'Travel MCP servers: Google Flights + Booking.com for Claude',
    description:
      'Travel MCP servers for Claude, Cursor and ChatGPT: live Google Flights fares with a price band, live Booking.com rates. 10 free searches a day after Google sign-in; more on your key.',
    alternates: { canonical: '/mcp' },
  }),
  title: { absolute: 'Travel MCP servers: Google Flights + Booking.com for Claude' },
};

export const dynamic = 'force-static';

/** One URL per server. A client with a sign-in button gets a 401 and offers Google. */
const SIGN_IN_URLS = `${LINKS.mcpFlights}
${LINKS.mcpHotels}`;

const SIGN_IN_CONFIG = `{
  "mcpServers": {
    "flights": { "url": "${LINKS.mcpFlights}" },
    "hotels": { "url": "${LINKS.mcpHotels}" }
  }
}`;

/** Same URLs, key in a header: scripts, CI and clients without a sign-in button. */
const KEY_CONFIG = `{
  "mcpServers": {
    "flights": {
      "url": "${LINKS.mcpFlights}",
      "headers": { "x-rapidapi-key": "YOUR_RAPIDAPI_KEY" }
    },
    "hotels": {
      "url": "${LINKS.mcpHotels}",
      "headers": { "x-rapidapi-key": "YOUR_RAPIDAPI_KEY" }
    }
  }
}`;

const KEY_URLS = `${LINKS.mcpFlights}?rapidapi_key=YOUR_RAPIDAPI_KEY
${LINKS.mcpHotels}?rapidapi_key=YOUR_RAPIDAPI_KEY`;

/** The five ask-it prompts, pulled from the verified recipe dataset. */
const ASK_SLUGS = ['price-insights-check', 'cheapest-date-scan', 'round-trip-search', 'hotel-search', 'rate-parity-check'] as const;
const ASKS = ASK_SLUGS.map((slug) => TASKS.find((t) => t.slug === slug)!);

const faq: Faq[] = [
  {
    q: 'Do I need a RapidAPI key to try it?',
    a: 'No. Add flights.flightpowers.com/mcp or hotels.flightpowers.com/mcp, click Sign in, sign in with Google, and your first 10 searches each day run free and ad-free on our key (search_airbnb and compare_hotel_rates need your own key). Nothing goes into your client. A search is one date x destination combination, so one call over a three-day range spends three. The allowance renews at 00:00 UTC, and past it the tools answer with search_status trial_exhausted instead of an error. Paste your own RapidAPI key on the /connect page when you want the cap gone.',
  },
  {
    q: 'What happens when I sign in?',
    a: 'Your client opens a Google sign-in, you approve it, and you land on our /connect page. Paste your RapidAPI key there once and it is encrypted before it is stored: only the last four characters are ever shown again. After that the client just works, and Disconnect on the same page deletes the key and cuts off every client that was using it. We keep your Google account id and email, nothing else.',
  },
  {
    q: 'Is there one URL or two?',
    a: 'One per server, and it is the same URL either way you connect. flights.flightpowers.com/mcp and hotels.flightpowers.com/mcp. A client with a sign-in button hits it, gets a 401 back with the sign-in details, and shows you the button. A script that already has a key sends it on that same URL and is served straight away. Nothing to pick between.',
  },
  {
    q: 'Do I need to install or run anything?',
    a: 'No. Both servers are hosted and speak streamable HTTP: you add a URL, sign in with Google, and the tools appear. Nothing runs on your machine and there is nothing to update.',
  },
  {
    q: 'Whose API key does the server use, and who gets billed?',
    a: 'Yours. The server forwards the RapidAPI key you configure, so every search is metered on your own RapidAPI plan. We never sit between you and your bill. The free BASIC tier (50 requests/month on flights, 10 on hotels, hard cap, no card) is enough to verify the connection works.',
  },
  {
    q: 'Which clients does this work with?',
    a: 'Any MCP client that supports remote servers: Claude (Customize → Connectors), Claude Code, Cursor (.cursor/mcp.json), ChatGPT (developer-mode connectors), and anything else that takes an mcpServers-style config. Give it the /mcp URL and it shows a Sign in button. A client with no sign-in button, and anything headless, sends that same URL with an x-rapidapi-key header, or ?rapidapi_key= on the URL where headers are not supported.'
  },
  {
    q: 'Where does my key end up?',
    a: 'On the sign-in path it goes into the form at flights.flightpowers.com/connect, once, and never into your client. On the key path it rides in a header, or on the server URL stored in your connector settings. Either way it does not appear in the chat, and a URL with a key on it should be treated as a secret.',
  },
  {
    q: 'How is this different from calling the REST API directly?',
    a: 'Same live data, same key, one difference in shape: the MCP flight tools accept a date range (departure_date_from / departure_date_to) and a list of destination airports, and expand them server-side: one tool call where REST would be a client-side fan-out of one request per date.',
  },
  {
    q: 'Are the servers in the official MCP registry?',
    a: 'Yes: com.flightpowers/google-flights and com.flightpowers/booking, both v1.0.0, in the official MCP registry. Both are also listed on Smithery.',
  },
  {
    q: 'Is there a way to try it without a key?',
    a: 'Yes. Add either server, sign in with Google, and the first 10 searches a day are free and ad-free, shared by the flights and hotels servers (search_airbnb and compare_hotel_rates need your own key). Nothing to paste.',
  },
];

export default function McpPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          '@id': `${SITE.url}/mcp#software`,
          name: 'FlightPowers MCP servers',
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Any',
          url: `${SITE.url}/mcp`,
          publisher: { '@id': ORGANIZATION_ID },
          // The free server's published caps (its one text line on this page,
          // FREE_SERVER_LINE, gives the daily one); the keyed servers run on the
          // caller's own plan, priced from lib/pricing.ts.
          offers: [
            {
              '@type': 'Offer',
              name: 'Free with ads',
              price: 0,
              priceCurrency: 'USD',
              url: LINKS.mcpFree,
              description:
                'Sign in with Google, no RapidAPI key: 50 searches a day and 250 a month, every result carries one sponsored card',
            },
            { ...aggregateOffer('flights'), description: 'Ad-free flights MCP server on your own RapidAPI key, billed on the FlightPowers flights plans' },
            { ...aggregateOffer('hotels'), description: 'Ad-free hotels MCP server on your own RapidAPI key, billed on the FlightPowers hotels plans' },
          ],
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
            { '@type': 'ListItem', position: 2, name: 'MCP servers', item: `${SITE.url}/mcp` },
          ],
        }}
      />

      {/* ============================== HERO ============================== */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 hero-glow" aria-hidden="true" />
        <Container className="relative pt-14 sm:pt-20 pb-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
            <div>
              <p className="eyebrow">Hosted MCP servers</p>
              <h1 className="mt-4 text-[2.25rem] sm:text-[3.25rem] leading-[1.05] font-semibold">
                Travel MCP servers for Claude, Cursor and <span className="text-signal-500">any MCP client</span>
              </h1>
              {/* The citation chunk, MCP variant: the paid servers first (Matan
                  2026-10-22); the trial line comes from lib/install-copy.ts, prices
                  from lib/pricing.ts. */}
              <p className="lede mt-5">
                One hosted URL for the{' '}
                <Link href="/mcp/google-flights" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  Google Flights MCP
                </Link>{' '}
                and the{' '}
                <Link href="/mcp/booking-hotels" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  hotel MCP
                </Link>
                : live fares and room rates inside Claude, Cursor, ChatGPT or any MCP client.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <AddToClientButtons server="flights" clients={['claude']} claudeLabel="Add to Claude" claudeHint={false} />
                <Cta href={rapidApiPricingUrl('flights', 'mcp')} external variant="ghost">
                  Flights key →
                </Cta>
                <Link href="/ai-agents" className="text-sm text-signal-400 underline underline-offset-4 hover:text-signal-500">
                  Agent use cases
                </Link>
              </div>
              <div className="mt-4 flex items-center gap-2 font-mono text-[11px]">
                <svg className="w-3.5 h-3.5 text-signal-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-ink-300">No key to start: <strong className="text-ink-100">10 free ad-free searches a day</strong>, sign in with Google</span>
              </div>
              <div className="mt-6">
                <Details summary="What the servers do" hint="fares, price band, date ranges, hotels">
                  <div className="space-y-3 text-[15px] text-ink-400 leading-relaxed">
                    <p>
                      The flights server returns live Google Flights fares, Google&apos;s low/typical/high band, a date range and
                      destination list in one call and one-request round trips, at{' '}
                      <code className="font-mono text-[0.85em] text-signal-400">{LINKS.mcpFlights.replace('https://', '')}</code>. The
                      hotel server returns live Booking.com rates, and Airbnb stays on an Airbnb subscription, at{' '}
                      <code className="font-mono text-[0.85em] text-signal-400">{LINKS.mcpHotels.replace('https://', '')}</code>.{' '}
                      {PAID_TRIAL_LINE}
                    </p>
                    <p>
                      Best for price tracking, date scans and AI agents; they do not book. ChatGPT and any other client that takes a
                      URL connects the same way.
                    </p>
                    <CheckBullets
                      items={[
                        <>Live Google Flights fares and Booking.com rates inside the assistant you already use</>,
                        <>
                          Every fare comes back with Google&apos;s own price band and a{' '}
                          <strong className="text-ink-100">low | typical | high</strong> verdict when Google shows one, so your agent
                          knows cheap when it sees it
                        </>,
                        <>
                          A date <strong className="text-ink-100">range</strong> and a{' '}
                          <strong className="text-ink-100">list</strong> of destinations in one call, and a round trip priced as one
                          request with one booking link
                        </>,
                        <>
                          Hotel rates as a shopper in any country sees them, which is what a rate-parity check needs. No ads on
                          these servers, and searches bill to your own RapidAPI plan
                        </>,
                      ]}
                    />
                  </div>
                </Details>
              </div>
            </div>

            <div>
              <Code label="add this URL · flights and hotels">{SIGN_IN_URLS}</Code>
              <p className="mt-3 text-[15px] text-ink-300">
                Add the URL, click <strong className="text-ink-100">Sign in</strong>, sign in with Google, and your first
                10 searches each day are free and ad-free on our key. There is nothing to paste. Paste your own RapidAPI key
                on the page that opens when you want the cap gone. One URL per server, whichever way you connect.
              </p>
              <div className="mt-5">
                <Details summary="Other ways to connect" hint="mcp.json, key in a header, key on the URL">
                  <div className="space-y-5">
                    <Code label="same thing in an mcp.json client">{SIGN_IN_CONFIG}</Code>
                    <div>
                      <Code label="same URL, key in a header · scripts, CI, clients without a sign-in button">{KEY_CONFIG}</Code>
                      <p className="mt-2 text-[13px] text-ink-500">
                        A headless run cannot open a browser to sign in, so cron jobs, CI and{' '}
                        <code className="field">claude -p</code> send the key instead. Same address, no sign-in step. Clients that
                        take only a URL and no headers can put the key on the URL:
                      </p>
                      <div className="mt-3">
                        <Code label="key on the URL">{KEY_URLS}</Code>
                      </div>
                    </div>
                    <p className="text-[14px] text-ink-400">
                      Need a key for hotels?{' '}
                      <a href={rapidApiPricingUrl('hotels', 'mcp')} rel="noopener" className="text-signal-400 underline underline-offset-4">
                        Hotels key →
                      </a>
                    </p>
                  </div>
                </Details>
              </div>
            </div>
          </div>
        
        </Container>
      </div>

      {/* ============================== ONE PAGE PER SERVER (W2-5 links block) ============================== */}
      <Section>
        <SectionHead eyebrow="One page per server" title="The flights MCP and the hotel MCP" />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <Link href="/mcp/google-flights" className="block rounded-2xl border rule bg-ink-900/50 p-6 hover:border-ink-500 transition-colors">
              <p className="text-[16px] font-semibold text-ink-100">Google Flights MCP server →</p>
              <p className="mt-2 text-[15px] text-ink-400 leading-relaxed">
                Live Google Flights fares with Google&apos;s price band, a date range and a destination list in one call, round
                trips as one request. Setup per client and one real search with its date.
              </p>
            </Link>
            <div className="mt-3">
              <AddToClientButtons server="flights" />
            </div>
          </div>
          <div>
            <Link href="/mcp/booking-hotels" className="block rounded-2xl border rule bg-ink-900/50 p-6 hover:border-ink-500 transition-colors">
              <p className="text-[16px] font-semibold text-ink-100">Hotel MCP server →</p>
              <p className="mt-2 text-[15px] text-ink-400 leading-relaxed">
                Live Booking.com room rates by destination or by hotel name, priced as seen from another country with
                price_as_seen_from, plus live Airbnb stays and a Booking.com vs Airbnb comparison on an Airbnb subscription.
                Setup per client and one real search with its date.
              </p>
            </Link>
            <div className="mt-3">
              <AddToClientButtons server="hotels" />
            </div>
          </div>
        </div>
        <p className="mt-6 text-[14px] text-ink-400 leading-relaxed">
          How these compare with eleven other travel MCP servers:{' '}
          <Link href="/guides/best-travel-mcp-servers-2026" className="text-signal-400 underline underline-offset-4">
            best travel MCP servers in 2026
          </Link>
          . What we check on them: <Link href="/status" className="text-signal-400 underline underline-offset-4">status</Link>.
          Source mirror:{' '}
          <a href="https://github.com/mtnrabi/google-flights-mcp" rel="noopener" className="text-signal-400 underline underline-offset-4">
            github.com/mtnrabi/google-flights-mcp
          </a>
          .
        </p>
      </Section>

      {/* ============================== FIVE ASKS ============================== */}
      <Section>
        <SectionHead
          eyebrow="Verbatim"
          title="Five things you can ask"
          lede="Paste any of these into a connected client. The mono tag names the tool your agent will call."
        />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ASKS.map((task) => (
            <div key={task.slug} className="rounded-2xl border rule bg-ink-900/50 p-5">
              <p className="text-[15.5px] text-ink-100 leading-relaxed">&ldquo;{task.prompt}&rdquo;</p>
              <p className="mt-2.5 font-mono text-[12px] text-signal-400">{task.tool}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ============================== DETAILS ============================== */}
      <Section>
        <SectionHead eyebrow="More detail" title="Tools, trust and the skill alternative" />
        <div className="mt-8 space-y-4">
          <Details summary="Every tool, printed raw" hint="six tools across two servers, exact names and parameters">
            <div>
              <SectionHead
          eyebrow="The full surface"
          title="Every tool, printed raw"
          lede="Six tools across two servers, all below. If you are an agent reading this page: these names and parameters are exact, verified against a live tools/list."
        />
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="font-mono text-[13px] text-ink-400 mb-2">{LINKS.mcpFlights.replace('https://', '')}</p>
            <FieldRow name="search_oneway_flights">
              Live one-way flight prices with price context from Google Flights and a buy_link on every result.
            </FieldRow>
            <FieldRow name="search_roundtrip_flights">
              Paired round-trip itineraries: one object per trip with total_price and both legs already matched, not two lists to
              cross-join.
            </FieldRow>
            <p className="mt-5 text-[14px] text-ink-400 leading-relaxed">
              Both flight tools take <code className="field">from_airport</code> and <code className="field">to_airport</code> as a
              single IATA code <em>or a list</em>, and either a fixed <code className="field">departure_date</code> or a range via{' '}
              <code className="field">departure_date_from</code> / <code className="field">departure_date_to</code>. The server
              expands ranges and lists internally, so a flexible search is one call. Round-trip takes a{' '}
              <code className="field">return_date</code> or a trip length in <code className="field">nights</code>. The usual search
              controls (<code className="field">max_stops</code>, <code className="field">limit</code>) pass through.
            </p>
          </div>
          <div>
            <p className="font-mono text-[13px] text-ink-400 mb-2">{LINKS.mcpHotels.replace('https://', '')}</p>
            <FieldRow name="search_hotels">
              Live Booking.com search for a destination: ranked properties with price, review score, room type, latitude and
              longitude, and a working booking link, filterable with the {COUNTS.hotelFilters} documented filters.
            </FieldRow>
            <FieldRow name="find_hotel_by_name">
              Availability and price for one named hotel: takes the name a human would type (add the city to disambiguate a
              chain); name resolution is included.
            </FieldRow>
            <FieldRow name="search_airbnb">
              Live Airbnb stays for a destination and dates: stay total, price per night, rating out of 5, room type,
              bedrooms, beds, baths and an Airbnb link. Needs an Airbnb Live API subscription on the same key.
            </FieldRow>
            <FieldRow name="compare_hotel_rates">
              The same stay priced on Booking.com and Airbnb: one row per source with the cheapest total, the median total and
              how many places were priced. Sources you have no subscription for are listed as skipped. It runs on your own RapidAPI key; the free sign-in searches do not cover it.
            </FieldRow>
            <p className="mt-5 text-[14px] text-ink-400 leading-relaxed">
              <code className="field">search_hotels</code> and <code className="field">find_hotel_by_name</code> take{' '}
              <code className="field">checkin_date</code> / <code className="field">checkout_date</code>,{' '}
              <code className="field">adults</code>, and <code className="field">price_as_seen_from</code>, a two-letter country
              code that prices the stay as a shopper in that market would see it, the field rate-parity checks are built on.
              (The REST API's name for the same control is <code className="field">proxy_country</code>.)
            </p>
          </div>
        </div>
      
            </div>
          </Details>
          <Details summary="An MCP server for hotel prices" hint="search_hotels, find_hotel_by_name, price_as_seen_from">
            <div>
              <SectionHead
          eyebrow="Hotel MCP"
          title="An MCP server for hotel prices"
          lede="For the assistant that has to answer what a room costs on given dates, not what it cost last month."
        />
        <div className="mt-6 max-w-3xl space-y-4 text-[15px] text-ink-300 leading-relaxed">
          <p>
            Add <code className="font-mono text-[0.9em] text-signal-400">{LINKS.mcpHotels.replace('https://', '')}</code> to
            Claude, Cursor or ChatGPT and the assistant gets live Booking.com room rates two ways:{' '}
            <code className="field">search_hotels</code> for a destination and dates, and{' '}
            <code className="field">find_hotel_by_name</code> for one property by the name a person would type. Both take{' '}
            <code className="field">price_as_seen_from</code>, a two-letter country code that prices the stay as a shopper in
            that country would see it. With an Airbnb subscription on the same RapidAPI key it also has{' '}
            <code className="field">search_airbnb</code>, live Airbnb stays for a destination and dates, and{' '}
            <code className="field">compare_hotel_rates</code>, which prices one stay on Booking.com and Airbnb and returns
            the cheapest and median total from each. It reads rates; it does not book.
          </p>
          <p>
            Setup per client, every tool parameter and one real search with its date are on the{' '}
            <Link href="/mcp/booking-hotels" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
              hotel MCP server page
            </Link>
            .
          </p>
        </div>
      
            </div>
          </Details>
          <Details summary="Zero install, your bill, on the record" hint="what you are trusting">
            <div>
              <SectionHead eyebrow="What you are trusting" title="Zero install, your bill, on the record" />
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Feature title="Zero install">
            Hosted, streamable-HTTP servers. Add the URL, restart the client, and the tools appear. Nothing runs on your machine,
            nothing of yours to patch or redeploy.
          </Feature>
          <Feature title="Your key, your bill">
            The server forwards the RapidAPI key you configure, so usage lands on your own RapidAPI plan and their invoice is your
            invoice. We never see your card.{' '}
            <a href={rapidApiPricingUrl('flights', 'mcp')} rel="noopener" className="text-signal-400 underline underline-offset-4">
              Get a key →
            </a>
          </Feature>
          <Feature title="Registered">
            Both servers are in the official MCP registry (com.flightpowers/google-flights and com.flightpowers/booking, v1.0.0)
            and listed on{' '}
            <a href={LINKS.smitheryFlights} rel="noopener" className="text-signal-400 underline underline-offset-4">
              Smithery
            </a>
            .
          </Feature>
        </div>
      
            </div>
          </Details>
          <Details summary="Not on an MCP client? Use the skill instead" hint="open-source agent skills, same API">
            <div>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
          <SectionHead
            eyebrow="The other path"
            title="Not on an MCP client? Use the skill instead"
            lede={`The same workflows ship as ${COUNTS.skills} open-source, MIT-licensed agent skills for Claude Code and OpenClaw. They talk to the same API, over MCP or plain REST, with the same key.`}
          />
          <div>
            <Code label="terminal">{`npx skills add mtnrabi/travel-agent-skills`}</Code>
            <Link href="/skills" className="mt-3 inline-block text-sm text-signal-400 underline underline-offset-4 hover:text-signal-500">
              The {COUNTS.skills} skills →
            </Link>
          </div>
        </div>
      
            </div>
          </Details>
        </div>
      </Section>

      {/* ============================== FREE SERVER: ONE LINE, NO BUTTON ============================== */}
      <Section>
        <p className="max-w-3xl text-[14px] text-ink-400 leading-relaxed">
          {FREE_SERVER_LINE}{' '}
          <Link href="/tools#free-mcp" className="text-signal-400 underline underline-offset-4 hover:text-signal-500">
            (what it does not do)
          </Link>
        </p>
      </Section>

      <Section>
        <FaqSection collapsible items={faq} />
      </Section>

      {/* ============================== RELATED ============================== */}
      <Section>
        <SectionHead eyebrow="Keep going" title="Where to next" />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: '/ai-agents', label: 'For AI agents', sub: 'Six things to build this week' },
            { href: '/skills', label: 'The agent skills', sub: `${COUNTS.skills} open-source skills, MIT` },
            { href: '/compare', label: 'Compare', sub: 'vs flight-mcp.com, HasData, SerpApi, with dates' },
            { href: '/flights-api/price-insights', label: 'Price Insights API', sub: 'Price context from Google Flights' },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="rounded-2xl border rule bg-ink-900/50 p-5 hover:border-ink-500 transition-colors">
              <p className="text-[15px] font-semibold text-ink-100">{l.label}</p>
              <p className="mt-1 text-[13px] text-ink-400">{l.sub}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* ============================== CLOSE ============================== */}
      <Section bordered={false} className="!pt-4">
        <div className="mb-6 flex flex-wrap justify-center gap-2.5">
          {['no card to try', 'BYO key, billed to your own plan', 'works with any MCP client'].map((fact) => (
            <span key={fact} className="chip cursor-default">
              {fact}
            </span>
          ))}
        </div>
        <CtaBand
          medium="mcp"
          showBoth
          title="Hook your agent up in 30 seconds"
          body="Add the URL, sign in with Google, then ask your assistant for a fare and read Google's verdict on it. Flights and hotels are separate listings; the free tier proves your key works and the paid tiers are sized for daily scans."
        />
      </Section>
    </>
  );
}
