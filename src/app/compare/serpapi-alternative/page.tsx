import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { Faq } from '@/components/ui';
import { perThousand } from '@/lib/pricing';
import { PRO, SwitchPage, link } from '../_components/SwitchPage';

/**
 * p100-seo, 2026-12-11. serpapi.com/pricing and serpapi.com/google-flights-api
 * were read on 2026-12-11 with a plain desktop user-agent. Quoted that day:
 * "Starter $ 25 / month ... 1,000 searches per month", "Free $ 0 / month ...
 * 250 searches per month", and from the Google Flights docs: "To obtain the
 * returning flight information for Round Trip (1), you need to make another
 * request using a departure_token." Price line scoped as CLAUDE.md requires:
 * about a sixth of SerpApi's price per search, their cheapest paid plan is $25
 * for 1,000. Their first round-trip call already carries the round-trip total;
 * only the return flight's details need the departure_token request (2026-12-16). Re-read both pages before changing a number here.
 */
const READ = '2026-12-11';
const PATH = '/compare/serpapi-alternative';
const TITLE = `SerpApi Google Flights alternative: $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} searches`;
const DESCRIPTION = `Moving Google Flights calls off SerpApi: the same live fares and price range, both legs in one request, PRO $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} against their $25 for 1,000.`;

export const metadata: Metadata = {
  ...withOg({ title: TITLE, description: DESCRIPTION, alternates: { canonical: PATH } }),
  title: { absolute: TITLE },
};

export const dynamic = 'force-static';

const faq: Faq[] = [
  {
    q: 'How much cheaper is it per search?',
    a: `PRO is $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} searches (${perThousand(PRO)} per 1,000), about a sixth of SerpApi’s price per search: their cheapest paid plan is $25 for 1,000 (serpapi.com/pricing, read ${READ}).`,
  },
  {
    q: 'Does SerpApi need a second request for a round trip?',
    a: `For the round-trip total, no: their first call already returns it. To see the return flight’s details, yes. Their Google Flights docs say: “To obtain the returning flight information for Round Trip (1), you need to make another request using a departure_token.” (read ${READ}). FlightPowers returns both legs and one total in one POST /v1/flights/roundtrip.`,
  },
  {
    q: 'Do I keep Google’s price insights?',
    a: 'Yes, when Google shows them: price_insights.typical_price_range becomes price_insights_low / price_insights_high, and price_insights.price_level becomes price_range_in_relation_to_other_periods (low / typical / high). There is no price_history series.',
  },
  {
    q: 'When should I stay on SerpApi?',
    a: 'When Google Flights is one engine among many you call there (Search, Maps, Shopping on one key), when you need multi-city trips or a price history series, or when you want the legal cover their plans list.',
  },
];

export default function Page() {
  return (
    <SwitchPage
      path={PATH}
      crumb="SerpApi alternative"
      read={READ}
      headline={TITLE}
      description={DESCRIPTION}
      h1={
        <>
          A SerpApi alternative for Google Flights, <span className="text-signal-500">at about a sixth of the price per search.</span>
        </>
      }
      situation="Google Flights is most of your SerpApi volume, and the quota or the second call for the return flight is what hurts."
      bullets={[
        'The same live Google Flights fares, and Google’s price range when Google shows one.',
        'A round trip in one request: both legs, one total, one booking link.',
        `PRO $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} searches; their cheapest paid plan is $25 for 1,000.`,
      ]}
      same={[
        { title: 'Google Flights data', line: 'Live fares, airlines, stops, durations and a Google Flights link.' },
        { title: 'Price insights', line: 'Google’s low and high for the route and a low / typical / high level, when shown.' },
        { title: 'Same inputs', line: 'Airports, dates, cabin, passengers and currency map one to one.' },
      ]}
      different={[
        { title: 'Return leg included', line: 'SerpApi returns the total in one call, but the return flight’s details need a second request with a departure_token. Ours returns both legs in one request.' },
        { title: 'Price per search', line: `${perThousand(PRO)} per 1,000 on PRO, against $25.00 on their Starter plan.` },
        { title: 'Flights specialist', line: 'One-way and round trip only. No multi-city, no price history series.' },
        { title: 'Booking.com on the same key', line: 'Hotel rates by city or hotel name, a separate subscription on one RapidAPI key.' },
      ]}
      before={{
        label: 'before · SerpApi google_flights, then a second call for the return',
        code: `curl "https://serpapi.com/search?engine=google_flights\\
&departure_id=PEK&arrival_id=AUS\\
&outbound_date=2027-04-15&return_date=2027-04-22\\
&type=1&currency=USD&api_key=$SERPAPI_KEY"

# the round-trip total is in this answer; the return flight's details need another request:
# ...&departure_token=<token from the first answer>`,
      }}
      after={{
        label: 'after · FlightPowers, both legs in one call',
        code: `curl -X POST https://api.flightpowers.com/v1/flights/roundtrip \\
  -H "x-api-key: $RAPIDAPI_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from_airport": "PEK",
    "to_airport": "AUS",
    "departure_date": "2027-04-15",
    "return_date": "2027-04-22",
    "currency": "USD"
  }'`,
      }}
      mapping={
        <>
          departure_id → <code className="field">from_airport</code>, arrival_id → <code className="field">to_airport</code>,
          outbound_date → <code className="field">departure_date</code>, return_date stays, type=2 (one way) →{' '}
          <code className="field">/v1/flights/oneway</code>, travel_class 1-4 → <code className="field">seat_type</code> 1-4,
          currency stays. Each itinerary comes back as one object with both legs and <code className="field">total_price</code>.
          The full table and a real captured answer are in the{' '}
          <Link href="/guides/serpapi-google-flights-alternative" className={link}>
            SerpApi migration guide
          </Link>
          .
        </>
      }
      faq={faq}
      sources={
        <>
          <p>
            serpapi.com/pricing, read {READ}: Free “$0 / month”, “250 searches per month”; Starter “$25 / month”, “1,000 searches
            per month”.
          </p>
          <p>
            serpapi.com/google-flights-api, read {READ}: “To obtain the returning flight information for Round Trip (1), you need
            to make another request using a departure_token.”
          </p>
          <p>
            Every SerpApi plan with its price per 1,000 is on{' '}
            <Link href="/compare/serpapi-pricing" className={link}>
              SerpApi pricing
            </Link>
            .
          </p>
        </>
      }
      more={[
        { href: '/guides/serpapi-google-flights-alternative', label: 'SerpApi alternative for Google Flights: the long migration guide' },
        { href: '/compare/serpapi', label: 'FlightPowers vs SerpApi, row by row' },
        { href: '/compare/serpapi-pricing', label: 'SerpApi pricing, every plan per 1,000 searches' },
        { href: '/guides/roundtrip-flight-prices-one-request', label: 'Round-trip prices in one request' },
      ]}
    />
  );
}
