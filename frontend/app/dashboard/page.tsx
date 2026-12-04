"use client";

import useSWR from "swr";
import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  CircleUserRound,
  Copy,
  MessageCircle,
  Percent,
  Users,
} from "lucide-react";
import { useToast } from "@/components/toast-provider";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import { QuickDepositForm } from "@/components/quick-deposit-form";
import { QuickWithdrawForm } from "@/components/quick-withdraw-form";

type User = {
  name: string;
  phone: string;
  balance: string;
  investments: string;
  withdrawals: string;
  referral_code: string;
};
type Investment = {
  uuid: string;
  amount: string;
  return_rate: string;
  status: string;
  started_at: string;
  package?: { name: string };
};
const kesFormatter = new Intl.NumberFormat("en-KE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const formatKes = (amount: string | number) =>
  `KES ${kesFormatter.format(Number(amount) || 0)}`;
const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(value))
    .replace(/\b(am|pm)\b/i, (suffix) => suffix.toUpperCase());

export default function DashboardPage() {
  const { showToast } = useToast();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const websiteName = process.env.NEXT_PUBLIC_WEBSITE_NAME ?? "Investment";
  const fetchJson = async <T,>(url: string) => {
    const response = await fetch(url, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Unauthenticated");
    return response.json() as Promise<T>;
  };
  const { data: user, error } = useSWR<User>(`${apiUrl}/user`, fetchJson, {
    refreshInterval: 3000,
    revalidateOnFocus: true,
    shouldRetryOnError: false,
    onError: () => {
      window.location.href = "/login";
    },
  });

  const { data: investments } = useSWR<Investment[]>(
    `${apiUrl}/investments`,
    fetchJson,
  );
  const recentInvestments = Array.isArray(investments)
    ? investments
        .filter((investment) => investment.status.toLowerCase() === "active")
        .slice()
        .sort(
          (a, b) =>
            new Date(b.started_at).getTime() - new Date(a.started_at).getTime(),
        )
        .slice(0, 3)
    : [];

  if (error) return null;
  if (!user)
    return (
      <main className="dashboard-page" aria-busy="true" aria-live="polite">
        <LoadingSpinner label="Loading your dashboard" />
      </main>
    );

  const referralUrl = `${window.location.origin}/register?ref=${encodeURIComponent(user.referral_code)}`;
  const copyReferralUrl = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      showToast("Referral link copied to clipboard.", "success");
    } catch {
      showToast("Unable to copy the referral link.", "error");
    }
  };
  const shareOnWhatsApp = () => {
    const message = encodeURIComponent(
      `Join me on ${websiteName}: ${referralUrl}`,
    );
    window.open(
      `https://wa.me/?text=${message}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <main className="portal-shell">
      <DashboardNavigation />
      <section className="portal-main">
        <header className="portal-header dashboard-header">
          <div className="portal-heading">
            <p className="eyebrow">{websiteName}</p>
            <h1>Welcome, {user.name}</h1>
            <p>Your account overview.</p>
          </div>
          <div className="portal-header-actions">
            <button className="profile-fixed-button" aria-label="Profile">
              <CircleUserRound size={22} />
            </button>
          </div>
        </header>
        <div className="account-grid">
          <article className="account-card account-card-primary">
            <span>Available balance</span>
            <strong>{formatKes(user.balance)}</strong>
            <small>Ready to invest or withdraw</small>
          </article>
          <article className="account-card">
            <span>Total investments</span>
            <strong>{formatKes(user.investments)}</strong>
            <small>Across all active plans</small>
          </article>
          <article className="account-card">
            <span>Total withdrawals</span>
            <strong>{formatKes(user.withdrawals)}</strong>
            <small>Processed from your account</small>
          </article>
        </div>
        <div className="quick-actions-grid">
          <QuickDepositForm defaultPhone={user.phone ?? ""} />
          <QuickWithdrawForm phone={user.phone ?? ""} balance={user.balance} />
        </div>
        <div className="dashboard-content-grid">
          <section className="overview-panel recent-investments-panel">
            <div className="panel-topline">
              <div>
                <p className="eyebrow">Your portfolio</p>
                <h2>Latest investments</h2>
              </div>
              <Link href="/investments/history">
                View all <ChevronRight size={16} />
              </Link>
            </div>
            {recentInvestments.length ? (
              <div className="recent-investments-list">
                {recentInvestments.map((investment) => (
                  <Link
                    className="recent-investment-row"
                    href={`/investments/history/${investment.uuid}`}
                    key={investment.uuid}
                  >
                    <div className="recent-investment-summary">
                      <p className="eyebrow">
                        {investment.package?.name ?? "Investment package"}
                      </p>
                      <strong>{formatKes(investment.amount)}</strong>
                    </div>
                    <div className="recent-investment-meta">
                      <span>
                        <Percent size={14} /> {investment.return_rate}%
                      </span>
                      <span>
                        <CalendarDays size={14} />{" "}
                        {formatDate(investment.started_at)}
                      </span>
                      <b className={`investment-status ${investment.status}`}>
                        {investment.status}
                      </b>
                    </div>
                    <ChevronRight size={18} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="recent-investments-empty">
                <p>No investments yet</p>
                <small>
                  Start with a deposit to see your latest investments here.
                </small>
                <Link href="/investments">
                  Explore packages <ChevronRight size={16} />
                </Link>
              </div>
            )}
          </section>
          <aside className="referral-panel">
            <div className="referral-icon">
              <Users size={22} />
            </div>
            <p className="eyebrow">Invite and earn</p>
            <h2>Grow with your network.</h2>
            <p>Share your referral link with friends and family.</p>
            <div className="referral-code">
              <span title={referralUrl}>{referralUrl}</span>
              <button onClick={copyReferralUrl} aria-label="Copy referral URL">
                <Copy size={15} /> Copy
              </button>
            </div>
            <div className="referral-actions">
              <button className="whatsapp-share" onClick={shareOnWhatsApp}>
                <MessageCircle size={16} /> WhatsApp
              </button>
              <Link href="/referrals">
                View referrals 
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
