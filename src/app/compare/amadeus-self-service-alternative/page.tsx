import { withOg } from '@/lib/meta';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { Faq } from '@/components/ui';
import { FLIGHT_PLANS } from '@/lib/pricing';
import { PRO, SwitchPage, link } from '../_components/SwitchPage';

/**
 * p100-seo, 2026-12-11. developers.amadeus.com was rendered in a headless
 * browser on 2026-12-11 and its announcement banner read, word for word:
 * "Amadeus for Developers self-service portal has been decommissioned on July
 * 17th, this website is for Amadeus Enterprise API Portal only". The year comes
 * from the archived copy of 2026-07-15 (the same source /compare/amadeus cites).
 * test.api.amadeus.com had no DNS record on 2026-12-11. Re-check both before
 * changing a date here.
 */
const READ = '2026-12-11';
const PATH = '/compare/amadeus-self-service-alternative';
const TITLE = 'Amadeus Self-Service alternative: a flight API you can get today';
const DESCRIPTION = `Amadeus Self-Service closed on July 17, 2026. Live Google Flights fares by API instead: one key, no OAuth, round trip in one request, $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')}.`;

export const metadata: Metadata = {
  ...withOg({ title: TITLE, description: DESCRIPTION, alternates: { canonical: PATH } }),
  title: { absolute: TITLE },
};

export const dynamic = 'force-static';

const faq: Faq[] = [
  {
    q: 'Is Amadeus Self-Service really gone?',
    a: 'Yes. The Amadeus for Developers home page says: “Amadeus for Developers self-service portal has been decommissioned on July 17th, this website is for Amadeus Enterprise API Portal only” (read 2026-12-11). An archived copy from 2026-07-15 gives the year: July 17, 2026. The Self-Service sandbox host, test.api.amadeus.com, had no DNS record when we checked on 2026-12-11.',
  },
  {
    q: 'What is the closest thing to Flight Offers Search I can sign up for today?',
    a: `If you used Flight Offers Search to show prices, a live Google Flights API covers that part: send two airport codes and dates, get fares as JSON with a booking link. FlightPowers is one of them: subscribe on RapidAPI, free for ${FLIGHT_PLANS[0]!.quota} searches a month with no card, PRO $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')}. There is no application or approval step.`,
  },
  {
    q: 'Can I book or issue tickets with FlightPowers?',
    a: 'No. It returns prices and a link that opens the same itinerary on Google Flights. If tickets were issued inside your product, you need Amadeus Enterprise or a booking API such as Duffel.',
  },
  {
    q: 'Is the data the same as Amadeus returned?',
    a: 'No. Amadeus served GDS content; FlightPowers returns what Google Flights shows a shopper at that moment. Carrier coverage differs, so run your three hardest routes on the free plan before you move.',
  },
  {
    q: 'What happens to my OAuth token code?',
    a: 'You can delete it. There is no token step: one key in an x-api-key header on every request, issued by RapidAPI when you subscribe.',
  },
];

export default function Page() {
  return (
    <SwitchPage
      path={PATH}
      crumb="Amadeus Self-Service alternative"
      read={READ}
      headline={TITLE}
      description={DESCRIPTION}
      h1={
        <>
          Amadeus Self-Service closed. <span className="text-signal-500">Here is a flight price API you can get today.</span>
        </>
      }
      situation="Your Self-Service keys stopped working on July 17, 2026, and Enterprise is an application, not a sign-up."
      bullets={[
        'Live Google Flights fares as JSON, by airport codes and dates.',
        'One key in a header. No OAuth token to fetch and refresh.',
        `Free plan with no card, then PRO $${PRO.priceMonthly} for ${PRO.quota.toLocaleString('en-US')} searches a month.`,
      ]}
      same={[
        { title: 'Search by IATA codes and dates', line: 'Origin, destination, dates, passengers and cabin, the same inputs Flight Offers Search took.' },
        { title: 'JSON back', line: 'Price, airline, stops, duration and times per itinerary.' },
        { title: 'Round trips', line: 'Both legs priced together, one total.' },
      ]}
      different={[
        { title: 'Data source', line: 'Live Google Flights results, not GDS content.' },
        { title: 'No booking', line: 'A buy_link opens the itinerary on Google Flights. No PNR, no ticket.' },
        { title: 'Google’s price range', line: 'Google’s usual low and high for the route, with a low / typical / high verdict, when Google shows one.' },
        { title: 'Hotels on the same key', line: 'Booking.com rates by city or hotel name: a separate subscription, the same RapidAPI key.' },
      ]}
      before={{
        label: 'before · Amadeus GET /v2/shopping/flight-offers (their archived example)',
        code: `curl -X GET "https://test.api.amadeus.com/v2/shopping/flight-offers?\\
originLocationCode=SYD&destinationLocationCode=BKK&\\
departureDate=2022-08-01&returnDate=2022-08-05&\\
adults=2&includedAirlineCodes=TG&max=3" \\
  -H "Authorization: Bearer $ACCESS_TOKEN"`,
      }}
      after={{
        label: 'after · FlightPowers, round trip in one call',
        code: `curl -X POST https://api.flightpowers.com/v1/flights/roundtrip \\
  -H "x-api-key: $RAPIDAPI_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from_airport": "SYD",
    "to_airport": "BKK",
    "departure_date": "2027-04-15",
    "return_date": "2027-04-19",
    "passengers": [1, 1],
    "departure_airline_codes": ["TG"],
    "limit": 3
  }'`,
      }}
      mapping={
        <>
          originLocationCode → <code className="field">from_airport</code>, destinationLocationCode →{' '}
          <code className="field">to_airport</code>, departureDate / returnDate → <code className="field">departure_date</code> /{' '}
          <code className="field">return_date</code>, adults=2 → <code className="field">passengers: [1, 1]</code> (one code per
          traveller), max → <code className="field">limit</code>. One-way searches go to{' '}
          <code className="field">/v1/flights/oneway</code>. The full field table is on{' '}
          <Link href="/compare/amadeus" className={link}>
            FlightPowers vs Amadeus
          </Link>
          .
        </>
      }
      faq={faq}
      sources={
        <>
          <p>
            developers.amadeus.com, read {READ}: “Amadeus for Developers self-service portal has been decommissioned on July 17th,
            this website is for Amadeus Enterprise API Portal only.”
          </p>
          <p>
            The year, from the archived copy of 2026-07-15:{' '}
            <a href="https://web.archive.org/web/20260715114814/https://developers.amadeus.com/" rel="noopener" className={link}>
              “will be decommissioned on July 17th, 2026”
            </a>
            .
          </p>
          <p>test.api.amadeus.com (the Self-Service sandbox host): no DNS record on {READ}.</p>
          <p>The “before” request is Amadeus’s own archived Flight Offers Search example, as quoted on our comparison page.</p>
        </>
      }
      more={[
        { href: '/guides/amadeus-self-service-alternatives', label: 'Amadeus Self-Service alternatives: every option you can still sign up for' },
        { href: '/compare/amadeus', label: 'FlightPowers vs Amadeus: the full parameter mapping and what we do not replace' },
        { href: '/guides/amadeus-flight-offers-vs-google-flights', label: 'Amadeus Flight Offers vs Google Flights data' },
        { href: '/flights-api', label: 'The Flights API reference' },
      ]}
    />
  );
}
