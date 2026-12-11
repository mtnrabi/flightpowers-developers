import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { Faq } from '@/components/ui';
import { FLIGHT_PLANS } from '@/lib/pricing';
import { PRO, SwitchPage, link } from '../_components/SwitchPage';

/**
 * p100-seo, 2026-12-11. duffel.com/pricing and the offer-requests reference
 * (duffel.com/docs/api/v2/offer-requests) were read on 2026-12-11 with a plain
 * desktop user-agent. Quoted from the pricing page that day: "$3.00 per order",
 * "1500:1 search to book ratio $0.005 per excess search", and its own example
 * "If you make 10 orders in a month, then you'll be allowed 10 * 1500 = 15000
 * searches free of charge. If you made 25,000 searches, then you'd pay
 * (25000 - 15000) * $0.005 = $50". The "before" request is cut down from the
 * reference's own example (slices, passengers, cabin_class, Duffel-Version: v2).
 * Re-read both pages before changing a number here.
 */
const READ = '2026-12-11';
const PATH = '/compare/duffel-alternative';
const TITLE = 'Duffel alternative for flight search and prices, no booking';
const DESCRIPTION = `Using Duffel only to show flight prices? Live Google Flights fares by API, no orders needed: $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} searches. Migration snippet inside.`;

const excessAtPro = (PRO.quota * 0.005).toFixed(2);

export const metadata: Metadata = {
  ...withOg({ title: TITLE, description: DESCRIPTION, alternates: { canonical: PATH } }),
  title: { absolute: TITLE },
};

export const dynamic = 'force-static';

const faq: Faq[] = [
  {
    q: 'When is Duffel the right choice?',
    a: 'When tickets are sold inside your product. Duffel creates orders and issues tickets; FlightPowers does not. If you book, stay on Duffel.',
  },
  {
    q: 'Why would a price-only app pay more on Duffel?',
    a: `Duffel’s pricing page charges $0.005 per excess search past a 1500:1 search-to-book ratio (read ${READ}), with its own example: 10 orders allow 15,000 searches. By that formula, a month with no orders and ${PRO.quota.toLocaleString('en-US')} searches is ${PRO.quota.toLocaleString('en-US')} × $0.005 = $${excessAtPro}. On FlightPowers PRO the same ${PRO.quota.toLocaleString('en-US')} searches are $${PRO.priceMonthly}, with no orders expected.`,
  },
  {
    q: 'Can my users still book?',
    a: 'Yes, on Google Flights: every result carries a buy_link that opens the same itinerary there, and the traveller books with the airline or agency Google lists. You do not take the payment.',
  },
  {
    q: 'Is there a free plan?',
    a: `Yes: ${FLIGHT_PLANS[0]!.quota} searches a month on the flights API, no card. Subscribe on RapidAPI and your key is on the Endpoints tab.`,
  },
];

export default function Page() {
  return (
    <SwitchPage
      path={PATH}
      crumb="Duffel alternative"
      read={READ}
      headline={TITLE}
      description={DESCRIPTION}
      h1={
        <>
          A Duffel alternative for flight prices, <span className="text-signal-500">when you do not sell the ticket.</span>
        </>
      }
      situation="You run offer requests to show fares, but bookings are rare, so Duffel’s search-to-book ratio bills the extra searches."
      bullets={[
        'Live Google Flights fares as JSON, with a booking link on every result.',
        `A flat monthly plan: PRO $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} searches, no orders expected.`,
        'Google’s usual price range for the route, when Google shows one.',
      ]}
      same={[
        { title: 'Search by airports and dates', line: 'Origin, destination, dates, passengers and cabin, as in an offer request.' },
        { title: 'Round trips in one request', line: 'Both legs and one total, like a two-slice offer request.' },
        { title: 'JSON over HTTPS', line: 'POST a JSON body with one header for auth.' },
      ]}
      different={[
        { title: 'No orders, no tickets', line: 'We return prices and a Google Flights link. Booking stays with the traveller.' },
        { title: 'Flat price', line: `$${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} searches. No per-order fee, no search-to-book ratio.` },
        { title: 'Google’s price range', line: 'A low / typical / high verdict on the fare, when Google shows one.' },
        { title: 'Claude and Cursor', line: 'The same data as an MCP server, on the same RapidAPI key.' },
      ]}
      before={{
        label: 'before · Duffel POST /air/offer_requests (cut from their docs)',
        code: `curl -X POST "https://api.duffel.com/air/offer_requests" \\
  -H "Duffel-Version: v2" \\
  -H "Authorization: Bearer $DUFFEL_ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"data": {
    "slices": [
      {"origin": "LHR", "destination": "JFK", "departure_date": "2027-04-15"},
      {"origin": "JFK", "destination": "LHR", "departure_date": "2027-04-22"}
    ],
    "passengers": [{"type": "adult"}],
    "cabin_class": "economy"
  }}'`,
      }}
      after={{
        label: 'after · FlightPowers, the same round trip',
        code: `curl -X POST https://api.flightpowers.com/v1/flights/roundtrip \\
  -H "x-api-key: $RAPIDAPI_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from_airport": "LHR",
    "to_airport": "JFK",
    "departure_date": "2027-04-15",
    "return_date": "2027-04-22",
    "passengers": [1],
    "seat_type": 1
  }'`,
      }}
      mapping={
        <>
          The first slice’s origin / destination / departure_date → <code className="field">from_airport</code> /{' '}
          <code className="field">to_airport</code> / <code className="field">departure_date</code>, the second slice’s date →{' '}
          <code className="field">return_date</code>, passengers → <code className="field">passengers</code> (1 adult, 2 child, 3
          infant on lap, 4 infant in seat), cabin_class economy → <code className="field">seat_type: 1</code>. One slice = a call
          to <code className="field">/v1/flights/oneway</code>. Every field is on the{' '}
          <Link href="/flights-api" className={link}>
            Flights API reference
          </Link>
          .
        </>
      }
      faq={faq}
      sources={
        <>
          <p>
            duffel.com/pricing, read {READ}: “$3.00 per order”; “This fee is charged monthly if you exceed a search to book ratio of
            1500:1”; “$0.005 per excess search”; and their example, “If you make 10 orders in a month, then you’ll be allowed 10 *
            1500 = 15000 searches free of charge. If you made 25,000 searches, then you’d pay (25000 - 15000) * $0.005 = $50”.
          </p>
          <p>
            duffel.com/docs/api/v2/offer-requests, read {READ}: the “before” request keeps their example’s endpoint, the{' '}
            <code className="field">Duffel-Version: v2</code> header, and the slices / passengers / cabin_class fields, with our
            own airports and dates.
          </p>
        </>
      }
      more={[
        { href: '/compare/duffel', label: 'Duffel API pricing, read line by line' },
        { href: '/guides/flight-price-api', label: 'Flight price API: live fares vs cached data vs booking APIs' },
        { href: '/guides/roundtrip-flight-prices-one-request', label: 'Round-trip prices in one request' },
        { href: '/flights-api', label: 'The Flights API reference' },
      ]}
    />
  );
}
