"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Percent,
} from "lucide-react";
import useSWR from "swr";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { useToast } from "@/components/toast-provider";
import { LoadingSpinner } from "@/components/loading-spinner";

type Package = {
  uuid: string;
  name: string;
  description: string | null;
  minimum_amount: string;
  return_rate: string;
  duration_days: number;
};
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const money = new Intl.NumberFormat("en-KE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const durationLabel = (value: number | string) => {
  const days = Number(value);
  if (days < 1) {
    const hours = days * 24;
    return `${Number.isInteger(hours) ? hours : hours.toFixed(2)} ${hours === 1 ? "hour" : "hours"}`;
  }
  return `${days} ${days === 1 ? "day" : "days"}`;
};
const fetcher = async (url: string) => {
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Unable to load investment packages.");
  return response.json();
};

export default function InvestmentsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { data: packages, error } = useSWR<Package[]>(
    `${apiUrl}/packages`,
    fetcher,
  );
  const [selected, setSelected] = useState<Package | null>(null);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitInvestment(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    const numericAmount = Number(amount);
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < Number(selected.minimum_amount)
    ) {
      showToast(
        `Minimum investment is KES ${money.format(Number(selected.minimum_amount))}.`,
        "error",
      );
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/investments`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          package_uuid: selected.uuid,
          amount: numericAmount,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message ?? "Unable to create investment.");
      showToast("Investment created successfully.", "success");
      router.push("/dashboard");
    } catch (requestError) {
      showToast(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create investment.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="portal-shell">
      <DashboardNavigation />
      <div className="portal-main">
        <header className="portal-header deposit-header">
          <div className="portal-heading">
            <p className="eyebrow">Build your portfolio</p>
            <h1>Investments</h1>
            <p>Choose a package and put your balance to work.</p>
          </div>
        </header>
        <section className="investment-page-content">
          {error ? (
            <div className="empty-history">
              Unable to load investment packages.
            </div>
          ) : !packages ? (
            <LoadingSpinner label="Loading investment packages" />
          ) : packages.length === 0 ? (
            <div className="empty-history">
              No investment packages are available right now.
            </div>
          ) : (
            <div className="package-grid">
              {packages.map((item) => (
                <article className="package-card" key={item.uuid}>
                  <div className="package-icon">
                    <ArrowUpRight size={21} />
                  </div>
                  <p className="eyebrow">{item.name}</p>
                  <h2>
                    {item.description ??
                      "A structured investment package for your portfolio."}
                  </h2>
                  <div className="package-meta">
                    <span>
                      <Percent size={15} /> {item.return_rate}% return
                    </span>
                    <span>
                      <CalendarDays size={15} />{" "}
                      {durationLabel(item.duration_days)}
                    </span>
                  </div>
                  <div className="package-footer">
                    <strong>
                      From KES {money.format(Number(item.minimum_amount))}
                    </strong>
                    <button
                      onClick={() => {
                        setSelected(item);
                        setAmount("");
                      }}
                    >
                      Invest <ChevronRight size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
      {selected && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section
            className="investment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="investment-modal-title"
          >
            <button
              className="modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close investment dialog"
            >
              ×
            </button>
            <p className="eyebrow">{selected.name}</p>
            <h2 id="investment-modal-title">
              How much would you like to invest?
            </h2>
            <p className="modal-copy">
              {selected.description ??
                "A structured investment package for your portfolio."}
            </p>
            <div className="modal-package-details">
              <span>
                <Percent size={15} /> {selected.return_rate}% return
              </span>
              <span>
                <CalendarDays size={15} />{" "}
                {durationLabel(selected.duration_days)}
              </span>
              <span>
                Minimum: KES {money.format(Number(selected.minimum_amount))}
              </span>
              <span>No maximum amount</span>
            </div>
            <form className="deposit-form" onSubmit={submitInvestment}>
              <label>
                <span>
                  Investment amount <b>*</b>
                </span>
                <div className="input-with-prefix">
                  <strong>KES</strong>
                  <input
                    type="number"
                    min={selected.minimum_amount}
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
              </label>
              <button className="deposit-submit" disabled={submitting}>
                {submitting ? "Creating investment…" : "Confirm investment"}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
