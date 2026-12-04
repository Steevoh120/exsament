"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import { ArrowUpFromLine, Phone } from "lucide-react";
import { useToast } from "@/components/toast-provider";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export function QuickWithdrawForm({
  phone,
  balance,
}: {
  phone: string;
  balance: string;
}) {
  const { showToast } = useToast();
  const { mutate } = useSWRConfig();
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
    if (value > Number(balance)) {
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
      setAmount("");
      showToast("Withdrawal request submitted successfully", "success");
      mutate(`${apiUrl}/user`);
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
    <section className="deposit-card quick-action-card">
      <div className="quick-action-heading">
        <div className="deposit-card-icon">
          <ArrowUpFromLine size={22} />
        </div>
        <div>
          <p className="eyebrow">Move funds</p>
          <h2>Withdraw</h2>
        </div>
      </div>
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
          <small>Minimum KES 100.00.</small>
        </label>
        <label>
          <span>Phone number</span>
          <div className="input-with-icon">
            <Phone size={18} />
            <input type="tel" value={phone} readOnly aria-readonly="true" />
          </div>
          <small>Paid out to your registered phone number.</small>
        </label>
        <button className="deposit-submit" type="submit" disabled={submitting}>
          {submitting ? "Submitting request..." : "Request withdrawal"}
        </button>
      </form>
    </section>
  );
}
