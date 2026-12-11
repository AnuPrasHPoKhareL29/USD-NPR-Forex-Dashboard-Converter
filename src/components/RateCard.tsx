import type { RateDirection } from "@/types/forex";

interface RateCardProps {
  label: string;
  value: number;
  change: number;
  direction: RateDirection;
  detail: string;
}

const directionStyles: Record<RateDirection, string> = {
  up: "text-emerald-700 bg-emerald-50",
  down: "text-rose-700 bg-rose-50",
  unchanged: "text-slate-600 bg-slate-100",
};

function trendLabel(direction: RateDirection, change: number) {
  if (direction === "up") return `▲ +${Math.abs(change).toFixed(2)}`;
  if (direction === "down") return `▼ -${Math.abs(change).toFixed(2)}`;
  return "— 0.00";
}

export default function RateCard({
  label,
  value,
  change,
  direction,
  detail,
}: RateCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            <span className="mr-1 text-base font-medium text-slate-500">NPR</span>
            {value.toFixed(2)}
          </p>
        </div>
        <span
          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${directionStyles[direction]}`}
        >
          {trendLabel(direction, change)}
        </span>
      </div>
      <p className="mt-4 text-xs text-slate-500">{detail}</p>
    </article>
  );
}
