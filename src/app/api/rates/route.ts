import { getForexDashboardData } from "@/lib/nrb";

export async function GET(request: Request) {
  const data = await getForexDashboardData();
  const forceRefresh = new URL(request.url).searchParams.has("refresh");

  return Response.json(data, {
    headers: {
      // Cache normal reads for five minutes, but let the manual refresh bypass
      // shared caches and fetch a fresh snapshot immediately.
      "Cache-Control": forceRefresh
        ? "no-store"
        : "public, max-age=0, s-maxage=300, stale-while-revalidate=60",
    },
  });
}
