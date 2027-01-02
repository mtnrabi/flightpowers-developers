import { CopyPrompt } from '@/components/CopyPrompt';

/**
 * One real, dated run shown on the MCP and assistant pages (refreshed 2027-01-02).
 *
 * Two live round-trip searches made through api.flightpowers.com on the date below, the
 * same search the flights connector makes for each departure date. Every number is copied
 * from those responses; nothing is rounded or estimated. Refresh the whole block together
 * (new run, new UPDATED date) rather than editing one row.
 */
export const RECENT_RUN = {
  updated: '2027-01-02',
  fetched: 'Jan 2, 2027, 12:14 to 12:23 UTC',
  route: 'New York (JFK) to Lisbon (LIS)',
  nights: 7,
  rows: [
    { out: 'Mon Mar 8, 2027', back: 'Mon Mar 15', price: '$624', airline: 'TAP Air Portugal, sold with JetBlue', stops: 'nonstop both ways', band: '$510 to $900', verdict: 'typical' },
    { out: 'Wed Mar 10, 2027', back: 'Wed Mar 17', price: '$557', airline: 'TAP Air Portugal, sold with JetBlue', stops: 'nonstop both ways', band: '$500 to $780', verdict: 'typical' },
  ],
  prompt: 'Round trip from JFK to Lisbon for 7 nights, leaving any day from March 8 to 12, 2027. Which day is cheapest, and is that price good?',
} as const;

export function RecentRun() {
  const r = RECENT_RUN;
  return (
    <div className="my-8 rounded-2xl border rule bg-ink-900/50 p-5 sm:p-6 not-prose">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal-400">Updated {r.updated} · a real run</p>
      <p className="mt-2 text-[17px] font-semibold text-ink-100">
        {r.route}, round trip, {r.nights} nights
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[14px]">
          <thead className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-400">
            <tr>
              <th className="py-2 pr-4 font-normal">Out</th>
              <th className="py-2 pr-4 font-normal">Back</th>
              <th className="py-2 pr-4 font-normal">Total</th>
              <th className="py-2 pr-4 font-normal">Flights</th>
              <th className="py-2 font-normal">Google&apos;s range</th>
            </tr>
          </thead>
          <tbody className="text-ink-200">
            {r.rows.map((row) => (
              <tr key={row.out} className="border-t rule">
                <td className="py-2.5 pr-4">{row.out}</td>
                <td className="py-2.5 pr-4">{row.back}</td>
                <td className="py-2.5 pr-4 font-mono">{row.price}</td>
                <td className="py-2.5 pr-4">
                  {row.airline}, {row.stops}
                </td>
                <td className="py-2.5">
                  {row.band}, {row.verdict}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[13.5px] leading-relaxed text-ink-400">
        Fetched {r.fetched} through our flights API, one request per departure date, both legs priced together in each. Leaving
        two days later saved $67 on the same nonstop. Fares move within minutes, so run it again before you book. In Claude or
        ChatGPT with the connector, the whole week is one sentence:
      </p>
      <div className="mt-3">
        <CopyPrompt prompt={r.prompt} tool="recent-run" />
      </div>
    </div>
  );
}
