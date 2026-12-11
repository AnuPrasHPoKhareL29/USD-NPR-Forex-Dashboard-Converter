export type RateDirection = "up" | "down" | "unchanged";

export interface UsdRatePoint {
  date: string;
  publishedOn: string;
  buy: number;
  sell: number;
  spread: number;
  buyChange: number;
  sellChange: number;
  spreadChange: number;
  direction: RateDirection;
  buyDirection: RateDirection;
  sellDirection: RateDirection;
  spreadDirection: RateDirection;
}

export interface ForexDashboardData {
  current: UsdRatePoint;
  history: UsdRatePoint[];
  publishedOn: string;
  isFallback: boolean;
}
