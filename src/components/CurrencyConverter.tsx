"use client";

import { useState } from "react";
import type { ForexDashboardData } from "@/types/forex";

type Direction = "usd-to-npr" | "npr-to-usd";
type RateType = "buy" | "sell";

interface CurrencyConverterProps {
  data: ForexDashboardData;
}

const inputClassName =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

export default function CurrencyConverter({ data }: CurrencyConverterProps) {
  const [direction, setDirection] = useState<Direction>("usd-to-npr");
  const [rateType, setRateType] = useState<RateType>("buy");
  const [amount, setAmount] = useState("");

  const numericAmount = amount.trim() === "" ? null : Number(amount);
  const invalidAmount =
    numericAmount !== null &&
    (!Number.isFinite(numericAmount) || numericAmount < 0);
  const rate = rateType === "buy" ? data.current.buy : data.current.sell;
  const result =
    numericAmount === null || invalidAmount
      ? null
      : direction === "usd-to-npr"
        ? numericAmount * rate
        : numericAmount / rate;
  const inputCurrency = direction === "usd-to-npr" ? "USD" : "NPR";
  const outputCurrency = direction === "usd-to-npr" ? "NPR" : "USD";
  const rateName = rateType === "buy" ? "NRB buying rate" : "NRB selling rate";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Quick conversion
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">
            Currency converter
          </h2>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1" aria-label="Conversion direction">
          <button
            type="button"
            onClick={() => {
              setDirection("usd-to-npr");
              setRateType("buy");
            }}
            aria-pressed={direction === "usd-to-npr"}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
              direction === "usd-to-npr"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            USD → NPR
          </button>
          <button
            type="button"
            onClick={() => {
              setDirection("npr-to-usd");
              setRateType("sell");
            }}
            aria-pressed={direction === "npr-to-usd"}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
              direction === "npr-to-usd"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            NPR → USD
          </button>
        </div>
      </div>

      <label className="mt-6 block text-sm font-medium text-slate-700" htmlFor="amount">
        Amount ({inputCurrency})
      </label>
      <input
        id="amount"
        className={inputClassName}
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        placeholder="Enter an amount"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        aria-invalid={invalidAmount}
        aria-describedby="conversion-message conversion-breakdown"
      />
      {invalidAmount ? (
        <p id="conversion-message" className="mt-2 text-sm text-rose-600">
          Enter a valid amount greater than or equal to zero.
        </p>
      ) : (
        <p id="conversion-message" className="mt-2 min-h-5 text-sm text-slate-500">
          {numericAmount === null ? "Your converted amount will appear below." : "\u00a0"}
        </p>
      )}

      <div className="mt-4 rounded-xl bg-indigo-50/80 p-4">
        <p className="text-sm font-medium text-indigo-800">You receive</p>
        <p className="mt-1 break-words text-3xl font-semibold tracking-tight text-indigo-950">
          {result === null
            ? "—"
            : `${outputCurrency} ${result.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`}
        </p>
      </div>

      <div
        id="conversion-breakdown"
        className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500"
      >
        <span>{rateName}: NPR {rate.toFixed(2)} per USD</span>
        <span>
          {direction === "usd-to-npr"
            ? `Calculation: amount × ${rate.toFixed(2)}`
            : `Calculation: amount ÷ ${rate.toFixed(2)}`}
        </span>
      </div>
    </section>
  );
}
