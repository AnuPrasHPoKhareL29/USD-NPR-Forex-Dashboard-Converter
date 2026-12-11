"use client";

import { useState } from "react";
import type { ForexDashboardData } from "@/types/forex";
import CurrencyConverter from "@/components/CurrencyConverter";
import RateCard from "@/components/RateCard";
import RateHistoryTable from "@/components/RateHistoryTable";

interface RatesDashboardProps {
  initialData: ForexDashboardData;
}

function formatPublishedDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "Asia/Kathmandu",
  }).format(parsed);
}

export default function RatesDashboard({ initialData }: RatesDashboardProps) {
  const [data, setData] = useState(initialData);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");

  async function refreshRates() {
    setIsRefreshing(true);
    setRefreshError("");

    try {
      const response = await fetch(`/api/rates?refresh=${Date.now()}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Rates could not be refreshed.");
      const latestData = (await response.json()) as ForexDashboardData;
      setData(latestData);
    } catch {
      setRefreshError("Unable to refresh right now. Please try again.");
    } finally {
      setIsRefreshing(false);
    }
  }

  const points = data.current;
  const statusLabel = data.isFallback ? "Sample rates" : "NRB rates";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <header className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-800 shadow-sm">
            <span
              className={`h-2 w-2 rounded-full ${
                data.isFallback ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            {statusLabel}
            <span className="text-slate-300">·</span>
            Published {formatPublishedDate(data.publishedOn)}
          </div>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            USD to NPR exchange rates
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Nepal Rastra Bank reference rates, daily movement, and a simple
            two-way currency converter.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshRates}
          disabled={isRefreshing}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
        >
          <svg
            aria-hidden="true"
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M16.5 8a6.5 6.5 0 0 0-11.7-2L3 8m0 0V4.5M3 8h3.5M3.5 12a6.5 6.5 0 0 0 11.7 2L17 12m0 0v3.5M17 12h-3.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {isRefreshing ? "Refreshing…" : "Refresh rates"}
        </button>
      </header>

      {data.isFallback && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          NRB is temporarily unavailable. Showing estimated sample rates; please
          verify before making a transaction.
        </div>
      )}
      {refreshError && (
        <p role="status" className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {refreshError}
        </p>
      )}

      <section aria-label="Current exchange rates" className="grid gap-4 md:grid-cols-3">
        <RateCard
          label="NRB Buying Rate"
          value={points.buy}
          change={points.buyChange}
          direction={points.buyDirection}
          detail="NPR received for 1 USD"
        />
        <RateCard
          label="NRB Selling Rate"
          value={points.sell}
          change={points.sellChange}
          direction={points.sellDirection}
          detail="NPR required to buy 1 USD"
        />
        <RateCard
          label="Buy / Sell Spread"
          value={points.spread}
          change={points.spreadChange}
          direction={points.spreadDirection}
          detail="Difference between selling and buying rates"
        />
      </section>

      <section className="mt-6 grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <CurrencyConverter data={data} />
        <RateHistoryTable history={data.history} />
      </section>

      <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs leading-5 text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>Reference exchange rates published by Nepal Rastra Bank (NRB).</p>
        <p>Rates may differ from those offered by commercial banks and money changers.</p>
      </footer>
    </div>
  );
}
