import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand } from '@/components/bands';
import { Breadcrumbs, Container, JsonLd, Section, SectionHead } from '@/components/ui';
import { SITE } from '@/lib/site';

export const metadata: Metadata = withOg({
  title: 'Guides: working code for flight & hotel data',
  description:
    'Guides for live flight and hotel pricing: Google Flights API keys, fare alerts, scraping with Playwright or Puppeteer, and sourced 2026 API comparisons.',
  alternates: { canonical: '/guides' },
});

export const dynamic = 'force-static';

const GUIDES = [
  {
    href: '/guides/five-minute-travel-agent',
    title: 'Set up your own 24/7 travel deal agent in 5 minutes',
    sub: 'One connector URL, a Google sign-in, and one prompt that prices 30 destinations from your airport and reports only the fares that came in under Google\u2019s own low end. Claude, Claude Code, Cursor and ChatGPT, with the free no-key server as the trial run.',
    tag: 'start here',
  },
  {
    href: '/guides/ai-travel-agent',
    title: 'Create your 24/7 AI travel agent',
    sub: 'Connect live flight and hotel data to Claude or ChatGPT in about 15 minutes, then schedule a daily scan of your routes that only pings you when Google\'s own verdict says the fare is low. Real captured runs, honest cost math.',
    tag: 'flagship',
  },
  {
    href: '/guides/google-flights-api-key',
    title: 'How to get a Google Flights API Key in 2026',
    sub: 'Step-by-step guide to getting a Google Flights API key through RapidAPI. Since Google shut down QPX Express in 2018, this is the path to live flight data as JSON. Takes under 2 minutes, includes a free tier.',
    tag: 'getting started',
  },
  {
    href: '/guides/google-flights-prices-python',
    title: 'How to get Google Flights prices with Python',
    sub: 'Twelve lines of requests, a real captured response, and the three price-insight fields that arrive with a fare when Google shows them. No browser pool, no tfs= encoding, and the limits stated up front.',
    tag: 'start here',
  },
  {
    href: '/guides/hotel-prices-python',
    title: 'How to get hotel prices with Python',
    sub: 'Live Booking.com rates with requests: a city search, one hotel by name, and why the same hotel gave two prices a minute apart.',
    tag: 'hotels',
  },
  {
    href: '/guides/flight-api-php',
    title: 'Flight and hotel prices in PHP',
    sub: 'Plain cURL on PHP 8.3: dates in parallel with curl_multi, Google\u2019s usual range on each fare, one hotel by name. Real output.',
    tag: 'start here',
  },
  {
    href: '/guides/openai-agents-sdk-flight-search',
    title: 'Add live flight search to an OpenAI Agents SDK agent',
    sub: 'A function tool over one POST, or the hosted MCP server. Working Python, real outputs, and the 5-second timeout to change.',
    tag: 'AI agents',
  },
  {
    href: '/guides/vercel-ai-sdk-flight-search',
    title: 'Add live flight search to a Vercel AI SDK app',
    sub: 'A typed tool with a zod schema that compares round trips to several cities, with one total per trip. Real output, and the MCP version.',
    tag: 'AI agents',
  },
  {
    href: '/guides/booking-com-api-key',
    title: 'Booking.com API key: how to get access, and the alternative',
    sub: 'How Booking.com\'s own API access works (Demand API for Managed Affiliate Partners, under contract), and live Booking.com rates on a RapidAPI key today, proxy_country included.',
    tag: 'getting started',
  },
  {
    href: '/guides/airbnb-api',
    title: 'Airbnb API in 2026: is there a public one, and a key you can buy',
    sub: 'Airbnb\'s own API serves host software under partner programs, with no guest search. Live Airbnb listings with the stay total and the price per night on a RapidAPI key, a real captured response, which filters run at Airbnb, the limits, and the alternatives with dated prices.',
    tag: 'hotels',
  },
  {
    href: '/guides/booking-com-api-alternative',
    title: 'Booking.com API alternative: live rates without approval',
    sub: 'The Demand API is for approved affiliate partners. Live Booking.com rates by hotel name or destination on a self-serve key, priced from a country you pick, three checks that tell a reliable rates API from a stale one, and the providers that fit better when you need more than Booking.com.',
    tag: 'hotels',
  },
  {
    href: '/guides/hotel-rates-api-benchmark-2026',
    title: 'Hotel rates API benchmark 2026: seven APIs, one hotel',
    sub: 'The same Lisbon search and the same Rome hotel sent to seven hotel price APIs, three runs each: speed, rows, which number includes the tax, pricing from two countries, price per request, and where mine loses.',
    tag: 'benchmark',
  },
  {
    href: '/guides/real-time-google-flights-data',
    title: 'How to get real-time Google Flights data',
    sub: 'The full walkthrough: endpoints, paste-and-run code, the price-insight fields, paired round-trips, and scanning a whole month of dates in one parallel burst.',
    tag: 'start here',
  },
  {
    href: '/guides/google-flights-api',
    title: 'Google Flights API in 2026: what exists and what it costs',
    sub: 'No, and there has not been one since QPX Express closed in April 2018. The three real options today: extraction APIs, GDS/booking APIs, and self-hosted scrapers, with the trade-offs stated plainly.',
    tag: 'explainer',
  },
  {
    href: '/guides/amadeus-self-service-alternatives',
    title: 'Amadeus API alternatives after Self-Service closed',
    sub: 'Both Amadeus Self-Service API hostnames have no DNS record, checked here on 2026-09-04. Every alternative a small team shortlists, with the access gate each one puts in front of you, quoted and dated, plus a real migration request and response.',
    tag: 'migration guide',
  },
  {
    href: '/guides/handle-empty-flight-search-results',
    title: 'Handling empty flight search results',
    sub: 'Why 200 [] is the most dangerous response a search API can return, the failure taxonomy behind it, and a vendor-neutral checklist for evaluating any search API\'s empty-result semantics.',
    tag: 'engineering essay',
  },
  {
    href: '/guides/google-flights-url-parameters',
    title: 'Google Flights URL parameters: tfs decoded, with examples',
    sub: 'What is inside a Google Flights URL: the tfs= base64url protobuf, the q= natural-language form, curr=. How to decode tfs at the wire level, and why you should never encode it yourself.',
    tag: 'deep dive',
  },
  {
    href: '/guides/monitor-hotel-rate-parity',
    title: 'Rate parity monitoring with a hotel price API',
    sub: 'The proxy_country mechanism, a repeat-sampled run across markets, how to tell a real gap from ordinary movement, a scheduling pattern, and honest notes on how often nothing is drifting at all.',
    tag: 'hotels',
  },
  {
    href: '/guides/scrape-google-flights-python',
    title: 'Google Flights scraper in Python: a working script (2026)',
    sub: 'A working Playwright scraper: why requests returns nothing, why you never hand-encode tfs=, anchoring on ARIA roles, waiting on a result list that streams, and where it stops paying for itself.',
    tag: 'do it yourself',
  },
  {
    href: '/guides/scrape-google-flights-puppeteer',
    title: 'How to scrape Google Flights with Puppeteer',
    sub: 'The Node version: puppeteer vs puppeteer-core, headless modes, ARIA selectors, waitForFunction on a settled row count, and the browser-pool maths behind a 30 date scan.',
    tag: 'do it yourself',
  },
  {
    href: '/guides/scrape-booking-com-prices',
    title: 'How to scrape Booking.com prices with Python',
    sub: 'Why requests plus BeautifulSoup returns a page with no prices, a working Playwright script, and the bug everyone hits: result ordering changes between identical runs, so row 1 is a different hotel each time.',
    tag: 'do it yourself',
  },
  {
    href: '/guides/fare-verdict-in-one-call',
    title: 'Is this flight price good? One API call answers it',
    sub: 'Google’s price band and its low | typical | high verdict ride on every search where Google shows them, so you can judge a fare on the first call instead of polling a route for weeks. Three live captures, one per verdict, and the two request settings that silently remove the band.',
    tag: 'start here',
  },
  {
    href: '/guides/build-a-flight-price-alert',
    title: 'Flight price tracker API: build a fare alert with a cron',
    sub: 'Schema, dedupe keys, sampling and thresholds with hysteresis, plus idempotent delivery. Then the cold-start problem, how Google\u2019s own price band removes it on the first run, and the cron line that runs it.',
    tag: 'do it yourself',
  },
  {
    href: '/guides/flight-api-in-n8n',
    title: 'Using a flight API in n8n',
    sub: 'A four-node fare watch that fires when Google\'s verdict says "low", with the community node or a plain HTTP Request node, exact POST body included.',
    tag: 'automation',
  },
  {
    href: '/guides/hotel-api-in-n8n',
    title: 'Using a hotel API in n8n',
    sub: 'A four-node rate monitor for Booking.com: schedule, search, filter by price threshold. Alert when rates drop, no scraping required.',
    tag: 'automation',
  },
  {
    href: '/guides/google-flights-api-make',
    title: 'Using the Google Flights API in Make.com',
    sub: 'A three-module scenario with the HTTP module: schedule, search, filter. Alert when the price is low, no price history to build.',
    tag: 'automation',
  },
  {
    href: '/guides/booking-api-make',
    title: 'Using the Booking.com API in Make.com',
    sub: 'A three-module scenario with the HTTP module: search hotels or check a specific property by name, no property IDs to maintain.',
    tag: 'automation',
  },
  {
    href: '/guides/google-flights-api-zapier',
    title: 'Using Google Flights API in Zapier',
    sub: 'Connect live Google Flights data to Zapier workflows with the HTTP Request action. Build price watches, price feeds, and automated alerts with a POST request.',
    tag: 'automation',
  },
  {
    href: '/guides/booking-api-zapier',
    title: 'Using the Booking.com hotel API in Zapier',
    sub: 'Connect live Booking.com hotel data to Zapier workflows with the HTTP Request action. Build rate watches, price feeds, and automated alerts.',
    tag: 'automation',
  },
  {
    href: '/guides/google-flights-mcp-cursor',
    title: 'Using the Google Flights MCP in Cursor',
    sub: 'Connect live flight and hotel data to Cursor with one block in .cursor/mcp.json. The agent can fetch real prices and test your travel features against live data.',
    tag: 'AI agents',
  },
  {
    href: '/guides/google-flights-mcp-vscode',
    title: 'The Google Flights MCP in VS Code and Cursor',
    sub: 'Install the flights and hotels MCP servers in VS Code or Cursor with one click or one mcp.json block, sign in with Google, and the agent reads live fares and Booking.com rates while it codes.',
    tag: 'AI agents',
  },
  {
    href: '/guides/google-flights-mcp-claude',
    title: 'The Google Flights MCP in Claude',
    sub: 'Add the Google Flights MCP to Claude or Claude Code, sign in with Google, and ask for a fare: 10 free searches a day, live Google Flights prices mid-conversation.',
    tag: 'AI agents',
  },
  {
    href: '/guides/booking-com-mcp-claude',
    title: 'Booking.com MCP in Claude',
    sub: 'Add the hotels MCP to Claude, sign in with Google, and ask for a hotel: live Booking.com rates by destination or by name, with one real search shown.',
    tag: 'AI agents',
  },
  {
    href: '/guides/google-flights-mcp-chatgpt',
    title: 'Using the Google Flights MCP in ChatGPT',
    sub: 'Connect live flight and hotel data to ChatGPT through developer-mode connectors. Real-time pricing from Google Flights and Booking.com in your conversations.',
    tag: 'AI agents',
  },
  {
    href: '/guides/travel-hacking-toolkit-claude-code',
    title: 'Use FlightPowers with travel-hacking-toolkit (Claude Code)',
    sub: 'The open-source travel-hacking-toolkit has a rapidapi skill that calls our Google Flights and Booking.com APIs. Install it in Claude Code, set one RapidAPI key, subscribe to both listings, and ask for a live fare or hotel rate.',
    tag: 'AI agents',
  },
  {
    href: '/guides/google-flights-mcp-cline',
    title: 'Using the Google Flights MCP in Cline',
    sub: 'Connect live flight and hotel data to Cline with one block in cline_mcp_settings.json. Real-time flight & hotel prices from Google Flights & Booking.com while the agent codes.',
    tag: 'AI agents',
  },
  {
    href: '/guides/roundtrip-flight-prices-one-request',
    title: 'How to get round-trip flight prices in one request',
    sub: 'Two one-way searches do not add up to a round-trip fare. A real BER to CDG run where the round trip cost $130 and the same two flights as one-ways $169, the field names that differ, and how to read an empty response.',
    tag: 'do it yourself',
  },
  {
    href: '/guides/overpaying-for-flights',
    title: 'How to check if your company is overpaying for flights',
    sub: 'Your finance export says what a trip cost, not what it should have cost. One request per leg returns Google\'s usual price band for that route and date, so the forward book can be graded against the market. The script, a captured run, the cabin trap, and the trips this cannot judge.',
    tag: 'do it yourself',
  },
  {
    href: '/guides/cheapest-destinations-from-one-airport',
    title: 'Cheapest destinations from one airport this month',
    sub: 'One call takes a list of destination airports and a departure date range and expands both server side. A captured 15-combination Berlin run, the limit setting that silently drops a whole destination from the response, the REST fan-out that does the same job, and how it differs from SerpApi\'s deals engine.',
    tag: 'do it yourself',
  },
  {
    href: '/guides/hotel-prices-by-hotel-name-api',
    title: 'Hotel rates API: every room price for one hotel by name',
    sub: 'No property ID and no catalogue sync. The headline rate in one call with matched_name to check the match, then every room and rate plan in two, from real responses: eight rooms, \u20ac497 to \u20ac1,055.',
    tag: 'hotels',
  },
  {
    href: '/guides/hotel-prices-by-country-api',
    title: 'Do hotel prices change by country?',
    sub: 'Sometimes, and it depends on the hotel, the room and the day. Two repeat-sampled runs five weeks apart, a room-by-room comparison, and why one call per country is not a measurement.',
    tag: 'hotels',
  },
  {
    href: '/guides/serpapi-google-flights-alternative',
    title: 'A SerpApi google_flights alternative',
    sub: 'What actually changes if you move a flight workload: the request shape, the paired round-trip, the price band. SerpApi plan figures quoted and dated, plus the cases where you should stay put.',
    tag: 'comparison',
  },
  {
    href: '/guides/amadeus-flight-offers-vs-google-flights',
    title: 'Amadeus flight offers or live Google Flights fares?',
    sub: 'Pick a source for a price tracker on two jobs: get the number a traveller would pay, and judge it. The observed state of Amadeus Self-Service, checked again on 2026-09-05.',
    tag: 'comparison',
  },
  {
    href: '/compare/skyscanner',
    title: 'Skyscanner API alternative: no partner approval, live fares',
    sub: 'An application, a two-week review and a commission model, against a key that works today. What their partners get that we cannot give.',
    tag: 'comparison',
  },
  {
    href: '/guides/flight-api-benchmark-2026',
    title: 'Best Google Flights API 2026: four APIs, same three searches',
    sub: 'The same three searches on FlightPowers, SerpApi, SearchApi and HasData in the same hour: identical fares to the dollar, then the real differences in round-trip requests, response time, scans, free tiers and price per 1,000. Raw numbers dated, including where ours loses.',
    tag: 'benchmark',
  },
  {
    href: '/guides/best-flight-data-apis-2026',
    title: 'The best flight data APIs in 2026',
    sub: 'The listicle, with disclosed bias: it starts with our own API and says so, quotes every competitor price with a retrieval date, and names the competitor that is cheaper per request than we are.',
    tag: 'comparison',
  },
  {
    href: '/guides/best-hotel-data-apis-2026',
    title: 'The best hotel data APIs in 2026',
    sub: 'Thirteen hotel data APIs with every competitor price quoted from their own live page and dated, including the seven whose unit price beats ours.',
    tag: 'comparison',
  },
  {
    href: '/guides/best-travel-data-apis-2026',
    title: 'Best travel APIs in 2026, sorted by what you need them for',
    sub: '\u201cTravel data API\u201d is four different products. A category map that sends you to the right shortlist before you call a vendor.',
    tag: 'comparison',
  },
  {
    href: '/guides/best-travel-mcp-servers-2026',
    title: 'Best travel MCP servers in 2027: flights, hotels, compared',
    sub: 'Thirteen flight and hotel MCP servers for Claude, Cursor and ChatGPT, each read from its own page or a live tools/list and dated, mine included and disclosed.',
    tag: 'comparison',
  },
  {
    href: '/guides/best-hotel-mcp-servers-2026',
    title: 'Best hotel MCP servers in 2026',
    sub: 'The hotel and stay MCP servers side by side: what each returns, how it signs you in, what it costs.',
    tag: 'comparison',
  },
  {
    href: '/guides/flight-price-api',
    title: 'Flight price API: the options compared',
    sub: 'Live fares, cached fare data and booking APIs are three different things. Free tiers and entry prices quoted from each vendor, dated.',
    tag: 'comparison',
  },
  {
    href: '/guides/hotel-price-api',
    title: 'Hotel price API: the options compared',
    sub: 'Live room rates as JSON: free tiers, cost per 1,000, Makcorps and StayAPI alternatives, and when building rate monitoring in house makes sense.',
    tag: 'comparison',
  },
];

export default function GuidesIndexPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'FlightPowers guides',
          url: `${SITE.url}/guides`,
          hasPart: GUIDES.map((g) => ({
            '@type': 'TechArticle',
            headline: g.title,
            url: `${SITE.url}${g.href}`,
          })),
        }}
      />

      <Container className="pt-10 sm:pt-14">
        <Breadcrumbs trail={[{ href: '/', label: 'Home' }, { href: '/guides', label: 'Guides' }]} />
      </Container>

      <Container className="pt-8 sm:pt-12 pb-4">
        <p className="eyebrow">Guides</p>
        <h1 className="mt-4 text-[2.25rem] sm:text-[3.25rem] leading-[1.05] font-semibold max-w-3xl">
          Working code, honest <span className="text-signal-500">guides</span>
        </h1>
        <p className="lede mt-5 max-w-2xl">
          Every guide is written against the live API, code first, with the limitations stated before you find them. Prices are never
          restated in guides: they go stale there; the current numbers always live on{' '}
          <Link href="/pricing" className="text-signal-400 underline underline-offset-4">/pricing</Link>.
        </p>
      </Container>

      <Section bordered={false} className="!pt-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {GUIDES.map((g) => (
            <Link key={g.href} href={g.href} className="rounded-2xl border rule bg-ink-900/50 p-6 hover:border-ink-500 transition-colors flex flex-col">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-500">{g.tag}</p>
              <h2 className="mt-2 text-[18px] font-semibold text-ink-100">{g.title}</h2>
              <p className="mt-2 text-[14.5px] text-ink-400 leading-relaxed flex-1">{g.sub}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead
          eyebrow="Prefer to click than to read?"
          title="The free tools run the same code"
          lede="Each guide has a tool that does its job in the browser, on our key. Judge the data before writing a line."
        />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { href: '/tools/flight-price-checker', label: 'Flight Price Checker', sub: 'A fare with its verdict' },
            { href: '/tools/cheapest-month-to-fly', label: 'Cheapest Month to Fly', sub: 'A whole month as a price grid' },
            { href: '/tools/hotel-price-by-country', label: 'Hotel Price by Country', sub: 'The 3-market parity check' },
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
          medium="guide"
          title="Every guide ends the same way: run it"
          body="Live flight and hotel data with the context to judge it. Free tier on RapidAPI, no card to try."
        />
      </Section>
    </>
  );
}
