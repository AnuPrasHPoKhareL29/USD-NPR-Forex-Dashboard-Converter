import type { UsdRatePoint } from "@/types/forex";

interface RateHistoryTableProps {
  history: UsdRatePoint[];
}

function formatDate(date: string) {
  const parsed = new Date(`${date}T12:00:00`);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Kathmandu",
  }).format(parsed);
}

function Change({ value }: { value: number }) {
  const positive = value > 0;
  const negative = value < 0;
  return (
    <span
      className={
        positive
          ? "font-medium text-emerald-700"
          : negative
            ? "font-medium text-rose-700"
            : "text-slate-500"
      }
    >
      {positive ? "+" : ""}
      {value.toFixed(2)}
    </span>
  );
}

export default function RateHistoryTable({ history }: RateHistoryTableProps) {
  const recentHistory = [...history].reverse().slice(0, 7);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 px-5 py-5 sm:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Recent publications
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">Rate history</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {recentHistory.length} days
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
              <th scope="col" className="px-5 py-3 font-semibold sm:px-6">Published</th>
              <th scope="col" className="px-4 py-3 font-semibold">Buy</th>
              <th scope="col" className="px-4 py-3 font-semibold">Sell</th>
              <th scope="col" className="px-4 py-3 font-semibold">Daily change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentHistory.map((point, index) => (
              <tr key={`${point.date}-${point.publishedOn}`} className="text-slate-700">
                <th scope="row" className="whitespace-nowrap px-5 py-4 font-medium text-slate-900 sm:px-6">
                  {formatDate(point.date)}
                  {index === 0 && (
                    <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      Latest
                    </span>
                  )}
                </th>
                <td className="whitespace-nowrap px-4 py-4">
                  <span className="font-medium">NPR {point.buy.toFixed(2)}</span>
                  <span className="ml-2 text-xs"><Change value={point.buyChange} /></span>
                </td>
                <td className="whitespace-nowrap px-4 py-4">
                  <span className="font-medium">NPR {point.sell.toFixed(2)}</span>
                  <span className="ml-2 text-xs"><Change value={point.sellChange} /></span>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-xs">
                  Buy <Change value={point.buyChange} />
                  <span className="mx-1.5 text-slate-300">/</span>
                  Sell <Change value={point.sellChange} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-5 py-3 text-xs text-slate-500 sm:px-6">
        Daily changes are compared with the previous published NRB rate.
      </p>
    </section>
  );
}
