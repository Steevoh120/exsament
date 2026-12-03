"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  Copy,
  Percent,
} from "lucide-react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useEffect, useState } from "react";

type Investment = {
  amount: string;
  return_rate: string;
  earned_amount: string | null;
  status: string;
  reference?: string | null;
  started_at: string;
  ends_at: string;
  package?: { name: string; duration_days: number };
};
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const money = new Intl.NumberFormat("en-KE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dateLabel = (value: string) => {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\b(am|pm)\b/i, (suffix) => suffix.toUpperCase());
};
const fetcher = async (url: string) => {
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Unable to load investment.");
  return response.json();
};

export default function InvestmentDetailPage() {
  const { uuid } = useParams<{ uuid: string }>();
  const { data: investment, error } = useSWR<Investment>(
    uuid ? `${apiUrl}/investments/${uuid}` : null,
    fetcher,
  );
  const [remaining, setRemaining] = useState(0);
  const [copied, setCopied] = useState(false);
  const copyReference = async () => {
    if (!investment?.reference) return;
    await navigator.clipboard.writeText(investment.reference);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  useEffect(() => {
    if (!investment || investment.status !== "active") return;
    const update = () =>
      setRemaining(
        Math.max(0, new Date(investment.ends_at).getTime() - Date.now()),
      );
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [investment]);
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor(remaining / 3600000) % 24;
  const minutes = Math.floor(remaining / 60000) % 60;
  const seconds = Math.floor(remaining / 1000) % 60;

  return (
    <main className="portal-shell">
      <DashboardNavigation />
      <div className="portal-main">
        <header className="portal-header deposit-header">
          <div className="portal-heading">
            <Link href="/investments/history" className="back-link">
              <ArrowLeft size={16} /> Investment history
            </Link>
            <p className="eyebrow">
              {investment?.package?.name ?? "Investment details"}
            </p>
            <h1>Investment details</h1>
            <p>Review this investment plan and its expected return.</p>
          </div>
        </header>
        {error ? (
          <p className="empty-history">Unable to load this investment.</p>
        ) : !investment ? (
          <LoadingSpinner label="Loading investment details" />
        ) : (
          <section className="investment-detail-card">
            <div className="detail-amount">
              <p className="eyebrow">Invested amount</p>
              <strong>
                KES {money.format(Number(investment.amount) || 0)}
              </strong>
              <span
                className={`investment-status-badge ${investment.status.toLowerCase()}`}
              >
                {investment.status}
              </span>
            </div>
            <div className="investment-detail-grid">
              <div>
                <CalendarDays size={18} />
                <small>Date invested</small>
                <strong>{dateLabel(investment.started_at)}</strong>
              </div>
              <div>
                <CalendarDays size={18} />
                <small>Date of maturity</small>
                <strong>{dateLabel(investment.ends_at)}</strong>
              </div>
              <div>
                <Percent size={18} />
                <small>Return rate</small>
                <strong>{investment.return_rate}%</strong>
              </div>
              <div className="investment-reference-detail">
                <small>Reference</small>
                <strong>
                  {investment.reference ?? ""}
                  {investment.reference && (
                    <button
                      type="button"
                      className="copy-reference-button"
                      onClick={copyReference}
                      aria-label="Copy investment reference"
                      title="Copy investment reference"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  )}
                </strong>
              </div>
              <div>
                <small>Expected return</small>
                <strong>
                  KES{" "}
                  {money.format(
                    investment.status.toLowerCase() === "cancelled"
                      ? 0
                      : (Number(investment.amount) || 0) *
                          (1 + Number(investment.return_rate || 0) / 100),
                  )}
                </strong>
              </div>
            </div>
            {investment.status === "active" && remaining > 0 && (
              <div className="investment-countdown">
                <Clock3 size={20} />
                <div>
                  <small>Time remaining</small>
                  <strong>
                    {days}d {hours}h {minutes}m {seconds}s
                  </strong>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
