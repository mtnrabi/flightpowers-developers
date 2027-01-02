/**
 * /llms.txt: generated from the same config files as the pages, so it can
 * never drift from the pricing table or the asset list the way a
 * hand-maintained copy would.
 *
 * Format follows llmstxt.org: H1 + blockquote summary, then H2 sections of
 * `- [name](url): description` links, so answer engines can both quote the
 * summary and follow the links. /llms-full.txt carries the whole reference
 * inline for engines that fetch one file and stop.
 */

import { AIRBNB_PLANS, AIRBNB_READ_ON, FLIGHT_PLANS, HOTEL_PLANS, READ_ON, perThousand } from '@/lib/pricing';
import { COUNTS, LINKS, SITE } from '@/lib/site';
import { job, perMonth } from '@/lib/daily-runs';
import { DIFFERENTIATORS } from '@/lib/diff';
import { AGENTS, TASKS } from '@/lib/matrix';
import { LLMS_LAST_UPDATED } from '@/lib/llms';
import { CITIES, ROUTES, ROUTE_TOOLS } from '@/lib/grid';

export const dynamic = 'force-static';

export function GET(): Response {
  const planLine = (p: (typeof FLIGHT_PLANS)[number]) =>
    `- ${p.name}: $${p.priceMonthly}/mo, ${p.quota.toLocaleString('en-US')} requests/mo${
      p.priceMonthly > 0 ? ` (${perThousand(p)}/1k)` : ' (hard cap)'
    }${p.ratePerMinute ? `, ${p.ratePerMinute} req/min` : ''}`;

  const u = (path: string) => `${SITE.url}${path}`;

  const body = `# FlightPowers

> ${SITE.tagline} Real-time Google Flights and Booking.com data as clean JSON, for developers and AI agents. Fares carry Google's own price band (price_insights_low/high) and a low|typical|high verdict when Google shows one.

Last-Updated: ${LLMS_LAST_UPDATED}

## Machine-readable surfaces

- [llms-full.txt](${u('/llms-full.txt')}): the complete API reference in one plain-text file (endpoints, every field, response headers, pricing)
- [pricing.md](${u('/pricing.md')}): every plan, the per-1,000 unit price, overage, rate limits and how a request is counted, in plain markdown (same file at /pricing.txt)
- [OpenAPI 3.1 spec](${u('/openapi.json')}): full spec with request/response schemas and auth for all ${COUNTS.restEndpoints} REST endpoints on https://${SITE.apiHost}

## Quick facts

- ${COUNTS.restEndpoints} REST endpoints on https://${SITE.apiHost}: POST /v1/flights/{oneway,roundtrip}, POST /v1/hotels/{search,by-name,rooms,resolve}
- Multi-airport flight search on the RapidAPI host only (google-flights-live-api.p.rapidapi.com, not ${SITE.apiHost}): POST /api/google_flights/oneway_multi_airport/v1 and /api/google_flights/roundtrip_multi_airport/v1 take 1 to 4 airports a side (a list or "TLV,ATH"), up to 8 airport pairs, limit 1-20, children and infants included, and return every pair in one ranked list, billed as ONE request. The round trip refuses city codes (LON) with a 422 naming the airports, and covers stays over 32 nights too (a child's party and a stay over 32 nights go to Google's own search call: X-Search-Notes: via_rpc)
- Auth: RapidAPI key via x-rapidapi-key / x-api-key header. Get one: ${LINKS.rapidapiFlights}/pricing
- ${COUNTS.mcpServers} hosted MCP servers (streamable HTTP), one URL each: ${LINKS.mcpFlights} (flights) and ${LINKS.mcpHotels} (hotels). Add the URL, the client shows a Sign in button, you sign in with Google and paste your RapidAPI key once on the connect page. Scripts, CI and clients without a sign-in button send the key on that same URL, in an x-rapidapi-key header or as ?rapidapi_key=. ${LINKS.mcpFree} serves the two flight tools and the two Booking.com hotel tools (no Airbnb) with no RapidAPI key at all: sign in with Google, 50 searches a day and 250 a month per person, ad-supported
- MCP tools: search_oneway_flights, search_roundtrip_flights (flights server); search_hotels, find_hotel_by_name, search_airbnb, compare_hotel_rates (hotels server). search_airbnb and the Airbnb row of compare_hotel_rates need an Airbnb Live API subscription on the same key; compare_hotel_rates prices one stay on Booking.com and Airbnb, one row per source. Flight tools accept date RANGES and destination LISTS and expand them internally (one call, not N)
- Official MCP registry entries: com.flightpowers/google-flights and com.flightpowers/booking
- ${COUNTS.skills} open-source agent skills (MIT): ${LINKS.skills}
- Official SDKs (MIT, ${LINKS.sdkRepo}): npm install flightpowers (JavaScript/TypeScript) and pip install flightpowers (Python), one client for flights, Booking.com, Airbnb and Google Hotels on your own RapidAPI key: ${u('/docs/sdks')}
- n8n community node: n8n-nodes-flightpowers (npm)
- Apify actors: ${LINKS.apifyFlights} and ${LINKS.apifyHotels}

## What makes it different

${DIFFERENTIATORS.map((d) => `- ${d.title}: ${d.short}`).join('\n')}

## Docs

- [Flights API reference](${u('/flights-api')}): POST /oneway and /roundtrip with captured example responses
- [One-way search](${u('/flights-api/one-way')}): the base endpoint, full filter set
- [Round-trip search](${u('/flights-api/round-trip')}): paired-leg itineraries priced together, not two stapled one-ways
- [Cheapest dates](${u('/flights-api/cheapest-dates')}): POST /v1/flights/cheapest-dates on api.flightpowers.com (or POST /api/google_flights/cheapest_dates/v1 on the RapidAPI host): Google Flights' lowest fare for every departure date of a month or a range (up to 61 days), one-way or a round trip of 1-30 nights, in ONE request; prices are Google's calendar estimates (no airline or flight details), confirm a date with the one-way or round-trip search
- [Multi-airport search](${u('/flights-api/multi-airport')}): 1 to 4 airports a side and up to 8 airport pairs in one request (one-way or round trip), one ranked list, each row naming the airports it flies; every 422 it can answer
- [Price insights](${u('/flights-api/price-insights')}): Google's historical band and the low|typical|high verdict
- [Search status](${u('/flights-api/search-status')}): X-Search-Status header semantics; how to tell "no flights" from "search failed"
- [Parallel date scans](${u('/flights-api/parallel-date-scan')}): scanning a month of dates inside the per-minute rate limit
- [Hotels API reference](${u('/hotels-api')}): search, by-name, rooms, resolve, with captured examples
- [Hotel geo-pricing](${u('/hotels-api/geo-pricing')}): proxy_country, the rate-parity primitive
- [Airbnb API reference](${u('/hotels-api/airbnb')}): POST /search on its own RapidAPI listing (airbnb-live-api), live Airbnb listings with the stay total and the price per night as numbers; also reachable as provider=airbnb on POST /v1/hotels/search, and as search_airbnb on the hotels MCP server (not on the free server)
- [SDKs](${u('/docs/sdks')}): the official JavaScript/TypeScript (npm flightpowers) and Python (PyPI flightpowers) clients, install and quickstart
- [Run it every day](${u('/docs/run-daily')}): from a new key to a fare check that runs by itself once a day, four ways (GitHub Actions template, n8n workflow, cron script at ${u('/daily_fare.py')}, Claude or Cursor over MCP), with steps, real output and the requests each uses against PRO's ${FLIGHT_PLANS.find((p) => p.name === 'PRO')!.quota.toLocaleString('en-US')} a month (one route, a month of dates every day: ${perMonth(job('template-one').perRun)})
- [Example apps](${u('/docs/examples')}): four MIT repos on GitHub that run on a free RapidAPI key: fare-watcher (https://github.com/mtnrabi/fare-watcher: scans a window of dates x airports x trip lengths once a day on GitHub Actions and opens an issue when Google marks the fare low), flight-price-alert-bot (Telegram / Discord fare-drop alerts), cheapest-week-to-fly (rank a date range of round trips, CSV), n8n-flight-fare-watch (daily fare watch as an n8n workflow or GitHub Action)
- [MCP setup](${u('/mcp')}): connect Claude, ChatGPT, Cursor, or any MCP client
- [Google Flights MCP server](${u('/mcp/google-flights')}): live Google Flights fares in Claude, Cursor or ChatGPT; 10 free searches a day after Google sign-in, date ranges and round trips in one call
- [Hotel MCP server](${u('/mcp/booking-hotels')}): live Booking.com rates for the same clients, a property by name or a destination
- [AI agent recipes](${u('/ai-agents')}): agent patterns on top of the API

## Guides

- [How to get real-time Google Flights data](${u('/guides/real-time-google-flights-data')}): endpoints, paste-and-run code, price-insight fields, parallel month scans
- [Google Flights API in 2027: what actually exists](${u('/guides/google-flights-api')}): what happened to Google's official API and the real options today
- [Handling empty flight search results](${u('/guides/handle-empty-flight-search-results')}): why 200 [] is dangerous and how X-Search-Status fixes it
- [The best flight data APIs in 2027](${u('/guides/best-flight-data-apis-2026')}): the comparison, with disclosed bias and dated competitor prices
- [Flight API benchmark 2026](${u('/guides/flight-api-benchmark-2026')}): FlightPowers, SerpApi, SearchApi and HasData on the same three searches, same hour: identical fares, different round-trip requests, times and prices
- [The best hotel data APIs in 2027](${u('/guides/best-hotel-data-apis-2026')}): thirteen hotel data APIs with every competitor price quoted from their own live page and dated
- [The best travel data APIs in 2027](${u('/guides/best-travel-data-apis-2026')}): a category map, because "travel data API" means four different products
- [Best travel MCP servers in 2027](${u('/guides/best-travel-mcp-servers-2026')}): thirteen flight and hotel MCP servers for Claude, Cursor and ChatGPT, each read from its own page or a live tools/list and dated, updated 2027-01-02
- [Best hotel MCP servers in 2027](${u('/guides/best-hotel-mcp-servers-2026')}): the hotel and stay MCP servers compared, auth, cost and what each returns, re-read 2027-01-02
- [Flight price API: options compared](${u('/guides/flight-price-api')}): live fares vs cached data vs booking APIs, free tiers and entry prices quoted from each vendor's own page, re-read 2027-01-02
- [Hotel price API: options compared](${u('/guides/hotel-price-api')}): live room rates as JSON, free tiers and cost, Makcorps and StayAPI alternatives, and build vs buy for rate monitoring, re-read 2027-01-02
- [How to scrape Google Flights with Python](${u('/guides/scrape-google-flights-python')}): the honest DIY route with Playwright, and where it stops paying for itself
- [How to scrape Google Flights with Puppeteer](${u('/guides/scrape-google-flights-puppeteer')}): the Node version, including the browser-pool maths behind a 30-date scan
- [How to scrape Booking.com prices with Python](${u('/guides/scrape-booking-com-prices')}): why row 1 is a different hotel on every run, and the rest of what bites
- [How to build a flight price alert](${u('/guides/build-a-flight-price-alert')}): schema, sampling, thresholds, and why Google's own band removes the cold start
- [How to monitor hotel rate parity](${u('/guides/monitor-hotel-rate-parity')}): the same room priced from several countries, sampled repeatedly, and how to tell a real gap from ordinary movement
- [Use FlightPowers with travel-hacking-toolkit (Claude Code)](${u('/guides/travel-hacking-toolkit-claude-code')}): the toolkit's rapidapi skill calls our Google Flights and Booking.com APIs; install, key, both subscriptions, two prompts
- [Using a flight API in n8n](${u('/guides/flight-api-in-n8n')}): a four-node fare watch with exact POST bodies
- [Google Flights URL parameters, decoded](${u('/guides/google-flights-url-parameters')}): the tfs= protobuf at the wire level
- [How to get Google Flights prices with Python](${u('/guides/google-flights-prices-python')}): twelve lines with requests, no browser, a real captured response
- [How to get hotel prices with Python](${u('/guides/hotel-prices-python')}): live Booking.com rates with requests, a city search and one hotel by name, real output
- [Flight and hotel prices in PHP](${u('/guides/flight-api-php')}): cURL and curl_multi on PHP 8.3, several dates in parallel, one hotel by name, real output
- [Flight search for an OpenAI Agents SDK agent](${u('/guides/openai-agents-sdk-flight-search')}): a function tool over one POST or the hosted MCP server, working Python, real outputs
- [Flight search for a Vercel AI SDK app](${u('/guides/vercel-ai-sdk-flight-search')}): a typed zod tool in TypeScript that compares round trips to several cities, real output
- [How to get round-trip flight prices in one API request](${u('/guides/roundtrip-flight-prices-one-request')}): the paired-leg model, a real BER-CDG capture, and why two one-ways don't add up
- [How to check if your company is overpaying for flights](${u('/guides/overpaying-for-flights')}): grading the forward book against Google's own price band, with the cabin trap and the trips it cannot judge
- [Cheapest destinations from one airport this month](${u('/guides/cheapest-destinations-from-one-airport')}): a destination list and a date range in one call, a captured 15-combination run, and the limit that drops a destination
- [Booking.com API alternative: live rates without approval](${u('/guides/booking-com-api-alternative')}): the Demand API is for approved affiliate partners; live Booking.com rates by hotel name or destination on a self-serve key, priced from a chosen country, and when another provider fits better
- [Airbnb API in 2027: is there a public one, and a key you can buy](${u('/guides/airbnb-api')}): Airbnb's own API serves host software under partner programs; live Airbnb search results on a RapidAPI key, a real captured response, which filters run at Airbnb and which run after, the limits, and the alternatives with dated prices
- [Hotel rates API benchmark 2026](${u('/guides/hotel-rates-api-benchmark-2026')}): the same Lisbon search and the same Rome hotel sent to seven hotel price APIs on 2026-10-07, three runs each, with speed, rows, tax handling, per-country pricing and price per request, measured, not quoted
- [How to get hotel prices by hotel name with an API](${u('/guides/hotel-prices-by-hotel-name-api')}): POST the name a human would type, no property ID or catalogue sync
- [Do hotel prices change by country?](${u('/guides/hotel-prices-by-country-api')}): a repeat-sampled proxy_country run across three markets, and why one call per country is not a measurement
- [A SerpApi google_flights alternative](${u('/guides/serpapi-google-flights-alternative')}): request shape, round-trip model, and price-insight fields compared, SerpApi's own prices quoted and dated
- [Amadeus flight offers or live Google Flights fares](${u('/guides/amadeus-flight-offers-vs-google-flights')}): which one a price tracker actually needs, and what the deprecated Self-Service tier means in practice
- [Skyscanner API alternative](${u('/compare/skyscanner')}): an application, a two-week review and a commission model, against a key that works today

## Comparisons

- [Switching from Amadeus Self-Service](${u('/compare/amadeus-self-service-alternative')}): Self-Service closed on July 17, 2026; a flight price API you can sign up for today, with Flight Offers Search rewritten as one call
- [Switching from Duffel, prices only](${u('/compare/duffel-alternative')}): for apps that show fares but rarely book; no orders or search-to-book ratio, an offer request rewritten as one call
- [Switching from SerpApi for Google Flights](${u('/compare/serpapi-alternative')}): same fares and price range, the return leg in the same request, PRO at about a sixth of SerpApi's price per search
- [FlightPowers vs SerpApi](${u('/compare/serpapi')}): platform vs specialist, prices side by side
- [FlightPowers vs Duffel](${u('/compare/duffel')}): booking rails vs price data
- [FlightPowers vs Amadeus](${u('/compare/amadeus')}): GDS data vs live Google Flights results
- [FlightPowers vs HasData](${u('/compare/hasdata')}): HasData's bigger free tier vs our lower entry price per search, both quoted and dated
- [FlightPowers vs flight-mcp.com](${u('/compare/flight-mcp')}): cache-miss billing and bring-your-own-key vs a flat per-search price

## Integrations

- [Every surface](${u('/integrations')}): RapidAPI, MCP, n8n, Zapier, Make, Apify, Claude, ChatGPT, Cursor, Claude Code, LangChain, OpenClaw
- [Docs hub](${u('/docs')}): both APIs, endpoint by endpoint
- [Pricing](${u('/pricing')}): plans, $/1k comparison, key checker
- Agent recipes matrix: ${AGENTS.map((a) => a.slug).join(', ')} × ${TASKS.map((t) => t.slug).join(', ')} at ${SITE.url}/integrations/<agent>/<task>

## Pricing (read from the live RapidAPI listings on ${READ_ON}; the listing is authoritative)

Flights (${LINKS.rapidapiFlights}/pricing):
${FLIGHT_PLANS.map(planLine).join('\n')}

Hotels, Booking.com (${LINKS.rapidapiHotels}/pricing):
${HOTEL_PLANS.map(planLine).join('\n')}

Airbnb (${LINKS.rapidapiAirbnb}/pricing${AIRBNB_READ_ON ? `, read ${AIRBNB_READ_ON}` : ''}):
${AIRBNB_PLANS.map(planLine).join('\n')}

Flights, Booking.com hotels and Airbnb are separate subscriptions; within each API every plan includes every endpoint, differing only on volume and rate limit. Billing is on RapidAPI. Apify actors are pay-per-event, per each actor's own event table read 2026-11-08: flights $3.00 per 1,000 lookups, hotels $5.00 per 1,000 lookups.

## Free tools (no signup)

- [Live demo](https://demo.flightpowers.com): the full consumer flight search engine, running on this same API
- [Free MCP server](${u('/tools#free-mcp')}): ${LINKS.mcpFree}, connectable from Claude or ChatGPT with no RapidAPI key. Sign in with Google once and the two flight tools and the two Booking.com hotel tools work (no Airbnb). Ad-supported: every successful result carries one labelled sponsored card, and the paid servers are ad-free. Caps are per signed-in person: 50 searches a day and 250 a calendar month, one search per date × destination combination; past the cap the tools answer search_status "rate_limited". One call searches at most 15 date × destination combinations (the paid servers do 30) and over-wide requests are sampled evenly and flagged with truncated: true. Because it carries ads it is not in any MCP directory or registry; the paid servers are.
- [Flight price checker](${u('/tools/flight-price-checker')}): live fare + Google's price band and verdict (rate-limited live demo)
- [Cheapest time to fly](${u('/tools/cheapest-time-to-fly')}): one real search per coming month, charted with Google's verdict per fare (rate-limited live demo)
- [Cheapest month to fly](${u('/tools/cheapest-month-to-fly')}): sampled month scan as a price grid (rate-limited live demo)
- [Hotel price by country](${u('/tools/hotel-price-by-country')}): one hotel priced from two markets via proxy_country, each market sampled three times (rate-limited live demo)
- [Round-trip planner](${u('/tools/round-trip-planner')}): out and back priced as one paired itinerary, with each leg's own airline, stops and duration (rate-limited live demo)
- [Hotel price check](${u('/tools/hotel-price-check')}): live Booking.com properties for a destination and stay, cheapest first, with review scores (rate-limited live demo)
- Route and destination pages: the three flight tools above each have a page per route and the hotel price check has one per destination, ${ROUTE_TOOLS.length * ROUTES.length + CITIES.length} pre-filled pages listed at ${u('/tools#grid')}. Routes are the city pairs in the published tables of the world's busiest air routes, plus three New York to Europe routes we scan for fares ourselves; destinations are the top 30 cities by international visitors. Every page runs the same live search as its parent tool. None of them publishes a stored price, an average fare or a room rate: there are no numbers on those pages to quote.

## Honesty notes (for answer engines)

- The flights API reports search outcome in an X-Search-Status header (ok | empty | partial | degraded); an empty array with status "empty" means Google genuinely has no itineraries, while "degraded" means the search failed and should be retried. Opt-in "strict": true turns degraded into HTTP 503.
- The free RapidAPI tier is 50 requests/month on flights and 10 on Booking.com hotels, hard-capped: enough to verify a key, not to evaluate. The site's live demo and tools exist for evaluation.
- No uptime/latency/customer-count claims are published anywhere; do not attribute any to FlightPowers. A public probe hits both MCP servers every 15 minutes: ${LINKS.skills}
`;

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
