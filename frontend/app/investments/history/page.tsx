"use client";

import Link from "next/link";
import useSWR from "swr";
import { CalendarDays, ChevronRight, Clock3, Percent } from "lucide-react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { LoadingSpinner } from "@/components/loading-spinner";

type Investment = {
  uuid: string;
  amount: string;
  return_rate: string;
  status: string;
  reference?: string | null;
  started_at: string;
  ends_at: string;
  package?: { name: string };
};
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
const money = new Intl.NumberFormat("en-KE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dateLabel = (value: string) => {
  const date = new Date(value);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const hours = date.getHours() % 12 || 12;
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()} ${hours}:${String(date.getMinutes()).padStart(2, "0")} ${date.getHours() >= 12 ? "PM" : "AM"}`;
};
const fetcher = async (url: string) => {
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Unable to load investments.");
  return response.json();
};

function getInvestments(data: unknown): Investment[] | null {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const response = data as Record<string, unknown>;
    if (Array.isArray(response.data)) return response.data;
    if (Array.isArray(response.investments)) return response.investments;
  }
  return null;
}

export default function InvestmentHistoryPage() {
  const { data, error } = useSWR<unknown>(
    `${apiUrl}/investments`,
    fetcher,
  );
  const investments = getInvestments(data);
  const active = investments?.filter((item) => item.status === "active") ?? [];
  const completed =
    investments?.filter((item) => item.status !== "active") ?? [];
  const list = (items: Investment[]) =>
    items.length ? (
      <div className="investment-history-list">
        {items.map((investment) => (
          <Link
            className="investment-history-row"
            href={`/investments/history/${investment.uuid}`}
            key={investment.uuid}
          >
            <div>
              <p className="eyebrow">
                {investment.package?.name ?? "Investment package"}
              </p>
              <div className="investment-history-amount">
                <strong>KES {money.format(Number(investment.amount) || 0)}</strong>
                <span className={`investment-status-badge ${investment.status.toLowerCase()}`}>
                  {investment.status}
                </span>
              </div>
            </div>
            <div className="investment-history-meta">
              <span>
                <Percent size={14} /> {investment.return_rate}%
              </span>
              <span>
                <CalendarDays size={14} /> {dateLabel(investment.started_at)}
              </span>
              <span>Ref: {investment.reference ?? ""}</span>
            </div>
            <ChevronRight size={18} />
          </Link>
        ))}
      </div>
    ) : (
      <p className="empty-history">No investments in this section.</p>
    );

  return (
    <main className="portal-shell">
      <DashboardNavigation />
      <div className="portal-main">
        <header className="portal-header deposit-header">
          <div className="portal-heading">
            <p className="eyebrow">Your portfolio</p>
            <h1>Investment history</h1>
            <p>Track active plans and completed investments.</p>
          </div>
        </header>
        {error || (data !== undefined && !investments) ? (
          <p className="empty-history">Unable to load investment history.</p>
        ) : !investments ? (
          <LoadingSpinner label="Loading investment history" />
        ) : (
          <div className="investment-history-sections">
            <section className="history-panel">
              <div className="panel-topline">
                <div>
                  <p className="eyebrow">In progress</p>
                  <h2>Active investments</h2>
                </div>
              </div>
              {list(active)}
            </section>
            <section className="history-panel">
              <div className="panel-topline">
                <div>
                  <p className="eyebrow">Finished plans</p>
                  <h2>Completed investments</h2>
                </div>
              </div>
              {list(completed)}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
