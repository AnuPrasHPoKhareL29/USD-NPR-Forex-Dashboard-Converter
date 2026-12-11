import "server-only";

import type {
  ForexDashboardData,
  RateDirection,
  UsdRatePoint,
} from "@/types/forex";

const NRB_ENDPOINT = "https://www.nrb.org.np/api/forex/v1/rates";
const REQUEST_TIMEOUT_MS = 6_000;
const HISTORY_DAYS = 10;

interface NrbUsdRate {
  date: string;
  publishedOn: string;
  buy: number;
  sell: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getNepalDate(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function getFromDate(toDate: string): string {
  const date = new Date(`${toDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - HISTORY_DAYS);
  return date.toISOString().slice(0, 10);
}

function directionFor(change: number): RateDirection {
  if (change > 0) return "up";
  if (change < 0) return "down";
  return "unchanged";
}

function withChanges(rates: NrbUsdRate[]): UsdRatePoint[] {
  return rates.map((rate, index) => {
    const previous = rates[index - 1];
    const buyChange = previous ? rate.buy - previous.buy : 0;
    const sellChange = previous ? rate.sell - previous.sell : 0;
    const spread = rate.sell - rate.buy;
    const previousSpread = previous ? previous.sell - previous.buy : spread;
    const spreadChange = spread - previousSpread;

    return {
      ...rate,
      spread,
      buyChange,
      sellChange,
      spreadChange,
      direction: directionFor(buyChange),
      buyDirection: directionFor(buyChange),
      sellDirection: directionFor(sellChange),
      spreadDirection: directionFor(spreadChange),
    };
  });
}

function parseRates(value: unknown): NrbUsdRate[] {
  if (!isRecord(value)) return [];
  const data = isRecord(value.data) ? value.data : value;
  const payload = Array.isArray(data.payload) ? data.payload : [];
  const parsed: NrbUsdRate[] = [];

  for (const item of payload) {
    if (!isRecord(item) || typeof item.date !== "string") continue;
    if (!Array.isArray(item.rates)) continue;

    const usdRate = item.rates.find((rate: unknown) => {
      if (!isRecord(rate) || !isRecord(rate.currency)) return false;
      return rate.currency.iso3 === "USD";
    });
    if (!isRecord(usdRate) || !isRecord(usdRate.currency)) continue;

    const unit = Number(usdRate.currency.unit);
    const buy = Number(usdRate.buy);
    const sell = Number(usdRate.sell);
    if (
      !Number.isFinite(unit) ||
      unit <= 0 ||
      !Number.isFinite(buy) ||
      !Number.isFinite(sell)
    ) {
      continue;
    }

    parsed.push({
      date: item.date,
      publishedOn:
        typeof item.published_on === "string" ? item.published_on : item.date,
      buy: buy / unit,
      sell: sell / unit,
    });
  }

  return parsed.sort((left, right) => left.date.localeCompare(right.date));
}

function fallbackData(): ForexDashboardData {
  const dates: string[] = [];
  const cursor = new Date(`${getNepalDate()}T00:00:00.000Z`);

  while (dates.length < 5) {
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  dates.reverse();
  const rates = dates.map((date, index) => ({
    date,
    publishedOn: date,
    buy: Number((147.62 + index * 0.035).toFixed(2)),
    sell: Number((148.22 + index * 0.035).toFixed(2)),
  }));
  const history = withChanges(rates);
  const current = history[history.length - 1];

  return {
    current,
    history,
    publishedOn: current.publishedOn,
    isFallback: true,
  };
}

export async function getForexDashboardData(): Promise<ForexDashboardData> {
  const to = getNepalDate();
  const query = new URLSearchParams({
    page: "1",
    per_page: "10",
    from: getFromDate(to),
    to,
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${NRB_ENDPOINT}?${query.toString()}`, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return fallbackData();

    const rates = parseRates(await response.json());
    if (rates.length < 2) return fallbackData();

    const history = withChanges(rates);
    const current = history[history.length - 1];
    return {
      current,
      history,
      publishedOn: current.publishedOn,
      isFallback: false,
    };
  } catch {
    return fallbackData();
  } finally {
    clearTimeout(timeout);
  }
}
