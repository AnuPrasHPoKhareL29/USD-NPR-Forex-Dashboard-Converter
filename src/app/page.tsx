import { Suspense } from "react";
import { connection } from "next/server";
import RatesDashboard from "@/components/RatesDashboard";
import { getForexDashboardData } from "@/lib/nrb";

function DashboardLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-5" aria-label="Loading exchange rates">
        <div className="h-7 w-44 rounded-full bg-slate-200" />
        <div className="h-10 max-w-xl rounded-lg bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-36 rounded-2xl bg-white shadow-sm" />
          ))}
        </div>
      </div>
    </main>
  );
}

async function DashboardContent() {
  await connection();
  const data = await getForexDashboardData();
  return <RatesDashboard initialData={data} />;
}

export default function Home() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
