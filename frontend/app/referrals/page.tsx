"use client";

import { useState } from "react";
import useSWR from "swr";
import { Check, Copy, Link2, Share2, Users, Wallet } from "lucide-react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";

type Referral = {
  id: number;
  name: string;
  created_at: string;
  paid: boolean;
  paid_amount: string | number | null;
  paid_date: string | null;
};
type ReferralData = { referral_code: string; referrals: Referral[] };
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const formatReferralDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
        .format(new Date(value))
        .replace(/\b(am|pm)\b/i, (suffix) => suffix.toUpperCase())
    : "Pending";
const fetcher = (url: string) =>
  fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  }).then(async (response) => {
    if (!response.ok) throw new Error("Unable to load referrals");
    return response.json();
  });

export default function ReferralsPage() {
  const { showToast } = useToast();
  const { data, error } = useSWR<ReferralData>(`${apiUrl}/referrals`, fetcher);
  const [copied, setCopied] = useState(false);
  const referralUrl =
    typeof window === "undefined" || !data
      ? ""
      : `${window.location.origin}/register?ref=${data.referral_code}`;
  const referrals = data?.referrals ?? [];
  const paidTotal = referrals.reduce(
    (sum, referral) => sum + Number(referral.paid_amount ?? 0),
    0,
  );

  async function copyLink() {
    await navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    showToast("Referral link copied.", "success");
    setTimeout(() => setCopied(false), 1800);
  }

  async function shareLink() {
    if (navigator.share)
      await navigator.share({
        title: "Join me",
        text: "Join me on our investment platform.",
        url: referralUrl,
      });
    else copyLink();
  }

  return (
    <main className="portal-shell">
      <DashboardNavigation />
      <section className="portal-main">
        <header className="portal-header deposit-header">
          <div className="portal-heading">
            <p className="eyebrow">GROW TOGETHER</p>
            <h1>Referrals</h1>
          </div>
        </header>
        {error ? (
          <div className="empty-history">Unable to load referrals.</div>
        ) : !data ? (
          <LoadingSpinner label="Loading referrals" />
        ) : (
          <div className="referral-page">
            <section className="referral-hero">
              <div className="referral-hero-copy">
                <div className="referral-page-icon">
                  <Link2 size={22} />
                </div>
                <p className="eyebrow">YOUR REFERRAL LINK</p>
                <h2>
                  Share your link.
                  <br />
                  Grow your rewards.
                </h2>
                <p>
                  Earn a 7% bonus when someone you refer makes their first
                  investment.
                </p>
              </div>
              <div className="referral-page-actions">
                <div className="referral-url-large">
                  <span>{referralUrl}</span>
                  <button onClick={copyLink} aria-label="Copy referral link">
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                  </button>
                </div>
                <button className="referral-share-button" onClick={shareLink}>
                  <Share2 size={17} /> Share link
                </button>
              </div>
            </section>
            <div className="referral-stats">
              <article>
                <Users size={20} />
                <span>Total referrals</span>
                <strong>{referrals.length}</strong>
              </article>
              <article>
                <Wallet size={20} />
                <span>Paid rewards · 7% first investment</span>
                <strong>
                  KES{" "}
                  {paidTotal.toLocaleString("en-KE", {
                    minimumFractionDigits: 2,
                  })}
                </strong>
              </article>
            </div>
            <section className="referral-list-card">
              <div className="panel-topline">
                <div>
                  <p className="eyebrow">YOUR NETWORK</p>
                  <h2>People you referred</h2>
                </div>
                <span>{referrals.length} total</span>
              </div>
              {referrals.length === 0 ? (
                <div className="empty-history">
                  No referrals yet. Share your link to get started.
                </div>
              ) : (
                <div className="referral-list">
                  {referrals.map((referral) => (
                    <div className="referral-list-row" key={referral.id}>
                      <div className="referral-avatar">
                        {referral.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong>{referral.name}</strong>
                        <small>
                          Registered: {formatReferralDate(referral.created_at)}
                        </small>
                        <small>
                          Paid: {formatReferralDate(referral.paid_date)}
                        </small>
                      </div>
                      <div
                        className={`referral-status ${referral.paid ? "is-paid" : ""}`}
                      >
                        {referral.paid
                          ? `KES ${Number(referral.paid_amount ?? 0).toLocaleString()}`
                          : "Pending"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </section>
    </main>
  );
}
