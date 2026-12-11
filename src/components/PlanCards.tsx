import Link from 'next/link';
import { TrackedLink } from './TrackedLink';
import { perThousand, type Plan } from '@/lib/pricing';
import { rapidApiPricingUrl, type RapidApiListing } from '@/lib/site';

/**
 * One listing's plans as four cards with a button each, for the top of
 * /pricing.
 *
 * Every number comes from lib/pricing.ts. Clicks beacon with medium
 * "pricing-top", so they read apart from the tables further down.
 */
export function PlanCards({ api, label, plans }: { api: RapidApiListing; label: string; plans: Plan[] }) {
  return (
    <div>
      <p className="font-mono text-[12px] text-signal-400">{label}</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {plans.map((plan) => {
          const href = rapidApiPricingUrl(api, 'pricing', `pricing-top-${plan.name.toLowerCase()}`);
          const u = new URL(href);
          const free = plan.priceMonthly === 0;
          return (
            <li
              key={plan.name}
              className={`flex flex-col rounded-2xl border p-4 sm:p-5 ${
                plan.recommended ? 'border-signal-600/50 bg-signal-600/[0.06]' : 'rule bg-ink-900/60'
              }`}
            >
              <p className="text-[14px] font-semibold text-ink-100">{plan.name}</p>
              <p className="mt-1 text-2xl font-semibold text-ink-100 tabular-nums">
                ${plan.priceMonthly}
                <span className="text-[13px] font-normal text-ink-400"> / month</span>
              </p>
              <p className="mt-2 text-[14px] text-ink-300">{plan.quota.toLocaleString('en-US')} requests a month</p>
              <p className="mt-1 text-[13px] text-ink-400">
                {free ? 'No card. Stops at the cap.' : `${perThousand(plan)} per 1,000, ${plan.ratePerMinute} a minute`}
              </p>
              <div className="mt-auto pt-4">
                <TrackedLink
                  href={href}
                  target={`${u.host}${u.pathname}`}
                  medium="pricing-top"
                  className="btn btn-primary w-full"
                >
                  {free ? 'Start free →' : `Get ${plan.name} →`}
                </TrackedLink>
                <p className="mt-2 text-center text-[12px] text-ink-500">
                  {free ? 'Subscribe on RapidAPI, no card' : 'Subscribe on RapidAPI'}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {/* p100-seo (2026-12-11): one button per plan, and what happens after the click, in three steps. */}
      <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ['Click a plan', 'Its RapidAPI pricing page opens.'],
          ['Log in and press Subscribe', 'Free plan: no card. Paid plans: RapidAPI takes the payment, we never see your card.'],
          ['Copy your key', 'It is on the Endpoints tab (X-RapidAPI-Key). Send it as x-api-key, or press Test Endpoint.'],
        ].map(([title, body], i) => (
          <li key={title} className="flex gap-3 rounded-xl border rule bg-ink-900/40 px-4 py-3">
            <span className="font-mono text-[14px] text-signal-500 tabular-nums">{i + 1}</span>
            <p className="text-[13.5px] leading-relaxed text-ink-400">
              <span className="font-semibold text-ink-100">{title}.</span> {body}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[13px] text-ink-500 leading-relaxed">
        Already subscribed?{' '}
        <a href="#key-check" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
          Check that your key works
        </a>
        .
        {api === 'flights' ? (
          <>
            {' '}
            <Link href="/docs/run-daily" className="text-ink-300 underline underline-offset-4 hover:text-signal-400">
              Four ways to run it every day
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
