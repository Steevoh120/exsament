"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowUpFromLine, Phone } from "lucide-react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";

type User = { phone: string; balance: string };
type Withdrawal = {
  uuid: string;
  amount: string;
  status: string;
  reference?: string | null;
  created_at: string;
};
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const fetcher = async (url: string) => {
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Unauthenticated");
  return response.json();
};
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
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()} ${hours}:${minutes} ${date.getHours() >= 12 ? "PM" : "AM"}`;
};
const statusLabel = (status: string) =>
  status === "cancelled"
    ? "Failed"
    : status.charAt(0).toUpperCase() + status.slice(1);
const statusClass = (status: string) =>
  status === "cancelled" ? "failed" : status;

export default function WithdrawPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { data: user, error } = useSWR<User>(`${apiUrl}/user`, fetcher, {
    refreshInterval: 3000,
  });
  const { data: withdrawals = [] } = useSWR<Withdrawal[]>(
    user ? `${apiUrl}/withdrawals` : null,
    fetcher,
    { refreshInterval: 3000 },
  );
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  if (error) return null;
  if (!user)
    return (
      <main className="dashboard-page">
        <LoadingSpinner label="Loading withdrawal page" />
      </main>
    );
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 100 || value > 100000) {
      showToast(
        "Enter an amount between KES 100.00 and KES 100,000.00.",
        "error",
      );
      return;
    }
    if (value > Number(user.balance)) {
      showToast(
        "Withdrawal amount cannot exceed your available balance.",
        "error",
      );
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/withdrawals`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: value }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message ?? "Unable to create withdrawal request.");
      showToast("Withdrawal request submitted successfully", "success");
      router.push("/dashboard");
    } catch (requestError) {
      showToast(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create withdrawal request.",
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
            <p className="eyebrow">Move funds</p>
            <h1>Withdraw funds</h1>
            <p>Request a withdrawal to your registered M-Pesa number.</p>
          </div>
        </header>
        <div className="deposit-layout">
          <section className="deposit-card">
            <div className="deposit-card-icon">
              <ArrowUpFromLine size={22} />
            </div>
            <h2>Withdrawal request</h2>
            <p className="deposit-intro">
              Your request will remain pending until it is reviewed and approved
              by an administrator.
            </p>
            <form className="deposit-form" onSubmit={submit}>
              <label>
                <span>
                  Amount <b>*</b>
                </span>
                <div className="input-with-prefix">
                  <span>KES</span>
                  <input
                    type="number"
                    min="100"
                    max="100000"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
                <small>Minimum KES 100.00 · Maximum KES 100,000.00</small>
              </label>
              <label>
                <span>Phone number</span>
                <div className="input-with-icon">
                  <Phone size={18} />
                  <input
                    type="tel"
                    value={user.phone}
                    readOnly
                    aria-readonly="true"
                  />
                </div>
                <small>
                  Your registered phone number cannot be changed here.
                </small>
              </label>
              <button
                className="deposit-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Submitting request..." : "Request withdrawal"}
              </button>
            </form>
          </section>
        </div>
        <section className="history-panel withdrawal-history">
          <div className="panel-topline">
            <div>
              <p className="eyebrow">Recent activity</p>
              <h2>Withdrawal history</h2>
            </div>
          </div>
          {withdrawals.length ? (
            <div className="history-list">
              {withdrawals.map((withdrawal) => (
                <div className="history-row" key={withdrawal.uuid}>
                  <span>
                    KES {money.format(Number(withdrawal.amount) || 0)}
                  </span>
                  <div className="withdrawal-meta">
                    <small>{dateLabel(withdrawal.created_at)}</small>
                    <small className="withdrawal-reference">
                      Ref: {withdrawal.reference ?? "Pending"}
                    </small>
                  </div>
                  <b className={`status-${statusClass(withdrawal.status)}`}>
                    {statusLabel(withdrawal.status)}
                  </b>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-history">No withdrawal requests yet.</p>
          )}
        </section>
      </section>
    </main>
  );
}
