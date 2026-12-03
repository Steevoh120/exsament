"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowDownToLine, ChevronRight, Phone } from "lucide-react";
import Link from "next/link";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";

type User = { phone: string; name: string };
type Deposit = {
  uuid: string;
  amount: string;
  phone?: string | null;
  transaction_id?: string | null;
  status: string;
  created_at: string;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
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
const fetchUser = async (url: string) => {
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Unauthenticated");
  return response.json() as Promise<User>;
};

export default function DepositPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { data: user, error } = useSWR<User>(`${apiUrl}/user`, fetchUser, {
    onError: () => {
      window.location.href = "/login";
    },
  });
  const { data: deposits = [] } = useSWR<Deposit[]>(
    user ? `${apiUrl}/deposits` : null,
    async (url: string) => {
      const response = await fetch(url, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Unable to load deposits");
      return response.json() as Promise<Deposit[]>;
    },
  );
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (error) return null;
  if (!user)
    return (
      <main className="dashboard-page" aria-busy="true">
        <LoadingSpinner label="Loading deposit page" />
      </main>
    );

  const userPhone = phone || user.phone || "";
  const submitDeposit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      showToast("Enter a deposit amount of at least KES 1.00.", "error");
      return;
    }
    if (!userPhone.trim()) {
      showToast("Enter a phone number to receive the M-Pesa prompt.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/deposits`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: numericAmount,
          phone: userPhone.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message ?? "Unable to create deposit request.");
      setAmount("");
      showToast(
        "Deposit initiated succefully. Check your device to complete transaction",
        "success",
      );
      router.push("/dashboard");
    } catch (requestError) {
      showToast(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create deposit request.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="portal-shell">
      <DashboardNavigation />
      <section className="portal-main">
        <header className="portal-header deposit-header">
          <div className="portal-heading">
            <p className="eyebrow">Add funds</p>
            <h1>Make a deposit</h1>
            <p>Top up your account securely with M-Pesa.</p>
          </div>
        </header>
        <div className="deposit-layout">
          <section className="deposit-card">
            <div className="deposit-card-icon">
              <ArrowDownToLine size={22} />
            </div>
            <h2>Deposit to your account</h2>
            <p className="deposit-intro">
              Enter the amount you would like to add and the phone number to use
              for payment.
            </p>
            <form className="deposit-form" onSubmit={submitDeposit}>
              <label>
                <span>
                  Amount <b>*</b>
                </span>
                <div className="input-with-prefix">
                  <span>KES</span>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
                <small>Minimum deposit: KES 1.00. There is no maximum.</small>
              </label>
              <label>
                <span>
                  Phone number <b>*</b>
                </span>
                <div className="input-with-icon">
                  <Phone size={18} />
                  <input
                    type="tel"
                    value={userPhone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="07XXXXXXXX"
                    required
                  />
                </div>
                <small>
                  This number will receive the M-Pesa payment prompt.
                </small>
              </label>
              <button
                className="deposit-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Preparing request..." : "Continue to M-Pesa"}
              </button>
            </form>
          </section>
        </div>
        <section className="history-panel">
          <div className="panel-topline">
            <div>
              <p className="eyebrow">Recent activity</p>
              <h2>Deposit history</h2>
            </div>
          </div>
          {deposits.length ? (
            <div className="history-list">
              {deposits.map((deposit) => (
                <div className="history-row" key={deposit.uuid}>
                  <span>
                    KES{" "}
                    {new Intl.NumberFormat("en-KE", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }).format(Number(deposit.amount) || 0)}
                  </span>
                  <span className="deposit-history-meta">
                    <small>{dateLabel(deposit.created_at)}</small>
                    <small>Ref: {deposit.transaction_id ?? ""}</small>
                  </span>
                  <b className={`status-${deposit.status}`}>{deposit.status}</b>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-history">No deposits yet.</p>
          )}
        </section>
      </section>
    </main>
  );
}
