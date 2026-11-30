/**
 * Plan data parsed from the live RapidAPI listing payloads. Re-read from the
 * live listings on 2026-09-28 (PUBLIC billingPlans in the anonymous
 * /pricing page payload): flights ULTRA overage 0.003 -> 0.002, flights MEGA
 * 50,000 @ 0.001 -> 25,000 @ 0.0015, hotels ULTRA $20 @ 0.003 -> $30 @
 * 0.0045, hotels MEGA $50 @ 0.002 -> $75 @ 0.003. Re-read 2026-11-01: hotels
 * ULTRA 6,500 @ 0.0045 -> 6,000 @ 0.006, hotels MEGA 25,000 @ 0.003 -> 15,000
 * @ 0.005 (new subscribers; existing ones keep their plan). 2026-11-08: flights
 * BASIC 10 -> 50 requests a month (a two-week test to 2026-11-22). Originally parsed 2026-08-26
 * (the `billingplan_` objects in the anonymous page HTML, filtered to
 * visibility === "PUBLIC" — the payload also contains private plans which
 * must NEVER render).
 *
 * Nothing here is estimated. If a figure is not on the listing it is not here.
 * Re-read the listings before changing any number, and update READ_ON.
 * scripts/check-pricing.mjs re-parses the live listings and fails the build
 * loudly on drift or on any non-public plan reaching this file.
 */
export const READ_ON = '2026-11-25';

/**
 * What a subscription does after checkout, shown under the plan boxes.
 * RapidAPI's terms: plans "automatically renew for additional periods" and a
 * consumer cancels "by selecting Unsubscribe from the applicable API plan page".
 */
export const RENEWAL_LINE =
  'Plans renew monthly. Cancel any time in RapidAPI; your key keeps working until the end of the period you paid for.';

export type Plan = {
  name: string;
  priceMonthly: number; // USD
  quota: number; // requests / month
  /** null = hard cap, no overage purchasable */
  overagePerRequest: number | null;
  /** requests per minute; null = not set on the listing */
  ratePerMinute: number | null;
  hardLimit: boolean;
  recommended?: boolean;
};

export const FLIGHT_PLANS: Plan[] = [
  { name: 'BASIC', priceMonthly: 0, quota: 50, overagePerRequest: null, ratePerMinute: null, hardLimit: true },
  { name: 'PRO', priceMonthly: 10, quota: 2500, overagePerRequest: 0.003, ratePerMinute: 150, hardLimit: false },
  { name: 'ULTRA', priceMonthly: 25, quota: 10000, overagePerRequest: 0.002, ratePerMinute: 250, hardLimit: false, recommended: true },
  { name: 'MEGA', priceMonthly: 50, quota: 25000, overagePerRequest: 0.0015, ratePerMinute: 500, hardLimit: false },
];

export const HOTEL_PLANS: Plan[] = [
  { name: 'BASIC', priceMonthly: 0, quota: 10, overagePerRequest: null, ratePerMinute: null, hardLimit: true },
  { name: 'PRO', priceMonthly: 10, quota: 2000, overagePerRequest: 0.006, ratePerMinute: 25, hardLimit: false },
  { name: 'ULTRA', priceMonthly: 30, quota: 6000, overagePerRequest: 0.006, ratePerMinute: 25, hardLimit: false },
  { name: 'MEGA', priceMonthly: 75, quota: 15000, overagePerRequest: 0.005, ratePerMinute: 50, hardLimit: false },
];

/**
 * Airbnb Live API (rapidapi.com/mtnrabi/api/airbnb-live-api), its own listing
 * and subscription. Ladder decided 2026-10-23 (PLAN §4.3 + the burst test,
 * state/gtm/research/multi-ota-2026-10-23 in the agents repo). The listing was
 * not public when this was written: scripts/check-pricing.mjs reads it like the
 * other two, so run it once the listing is public and before this deploys.
 * null until that check passes: the table then makes no "read from the live
 * listing" claim. Set it to the day check-pricing printed OK for airbnb.
 */
export const AIRBNB_READ_ON: string | null = '2026-11-25';

export const AIRBNB_PLANS: Plan[] = [
  { name: 'BASIC', priceMonthly: 0, quota: 100, overagePerRequest: null, ratePerMinute: null, hardLimit: true },
  { name: 'PRO', priceMonthly: 10, quota: 10000, overagePerRequest: 0.001, ratePerMinute: 60, hardLimit: false },
  { name: 'ULTRA', priceMonthly: 25, quota: 35000, overagePerRequest: 0.0007, ratePerMinute: 150, hardLimit: false },
  { name: 'MEGA', priceMonthly: 50, quota: 100000, overagePerRequest: 0.0005, ratePerMinute: 300, hardLimit: false },
];

/**
 * Google Hotels Live API (rapidapi.com/mtnrabi/api/google-hotels-live-api), its
 * own listing and subscription, public since 2026-10-23. Read from the live
 * /pricing page payload (PUBLIC billingPlans) on 2026-10-27: three public
 * plans; a fourth, higher tier is not public yet, so it is not here.
 * scripts/check-pricing.mjs reads this listing like the other three.
 */
export const GOOGLE_HOTELS_READ_ON: string | null = '2026-11-25';

export const GOOGLE_HOTELS_PLANS: Plan[] = [
  { name: 'BASIC', priceMonthly: 0, quota: 100, overagePerRequest: null, ratePerMinute: 10, hardLimit: true },
  { name: 'PRO', priceMonthly: 10, quota: 2500, overagePerRequest: 0.004, ratePerMinute: 60, hardLimit: false, recommended: true },
  { name: 'ULTRA', priceMonthly: 25, quota: 10000, overagePerRequest: 0.003, ratePerMinute: 120, hardLimit: false },
];

/** "$ per 1k requests" — the number a developer actually compares on. */
export function perThousand(plan: Plan): string {
  if (plan.priceMonthly === 0) return '—';
  return `$${((plan.priceMonthly / plan.quota) * 1000).toFixed(2)}`;
}

export function fmtQuota(plan: Plan): string {
  return `${plan.quota.toLocaleString('en-US')} / mo`;
}

export function fmtOverage(plan: Plan): string {
  if (plan.overagePerRequest === null) return plan.hardLimit ? 'hard cap' : '—';
  return `$${plan.overagePerRequest} / req`;
}

export function fmtRate(plan: Plan): string {
  return plan.ratePerMinute === null ? '—' : `${plan.ratePerMinute} / min`;
}

/**
 * Apify actors — pay-per-event pricing. Both figures read from the actors'
 * own pricingInfos (api.apify.com/v2/acts/mtnrabi~<actor>) on 2026-09-28,
 * re-read on 2026-11-08:
 * hotels `hotel_search` is $0.005 per lookup ($5.00 per 1,000, in force since
 * 2026-11-08 07:28Z; it was $0.0037 before) and flights
 * `flight_search` is $0.003 per lookup ($3.00 per 1,000, in force since
 * 2026-09-19; it was $0.00185 before). Apify's auto-computed
 * "$0.01/1,000 results" badge badly understates real cost and must never be
 * quoted.
 */
export const APIFY = {
  read_on: '2026-11-08',
  hotelsPer1kSearches: '$5.00 per 1,000 hotel lookups',
  hotelsSearchEvent: '$0.005 per lookup',
  hotelsResultEvent: '$0.00001 per result',
  hotelsStartEvent: '$0.00005 per run',
  flightsPer1kSearches: '$3.00 per 1,000 flight lookups',
  flightsSearchEvent: '$0.003 per lookup',
  flightsResultEvent: '$0.00001 per result',
  flightsStartEvent: '$0.00005 per run',
} as const;
