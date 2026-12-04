"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import { ArrowDownToLine, Phone } from "lucide-react";
import { useToast } from "@/components/toast-provider";
import {
  PHONE_HINT,
  PHONE_PATTERN,
  PHONE_PLACEHOLDER,
  sanitizePhoneInput,
} from "@/lib/phone";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export function QuickDepositForm({ defaultPhone }: { defaultPhone: string }) {
  const { showToast } = useToast();
  const { mutate } = useSWRConfig();
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const phoneValue = phone ?? defaultPhone;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 1) {
      showToast("Enter a deposit amount of at least KES 1.00.", "error");
      return;
    }
    if (!new RegExp(`^${PHONE_PATTERN}$`).test(phoneValue.trim())) {
      showToast(`Enter a valid phone number. ${PHONE_HINT}.`, "error");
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
        body: JSON.stringify({ amount: value, phone: phoneValue.trim() }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message ?? "Unable to create deposit request.");
      setAmount("");
      showToast(
        "Deposit initiated successfully. Check your device to complete the transaction.",
        "success",
      );
      mutate(`${apiUrl}/user`);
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
    <section className="deposit-card quick-action-card">
      <div className="quick-action-heading">
        <div className="deposit-card-icon">
          <ArrowDownToLine size={22} />
        </div>
        <div>
          <p className="eyebrow">Add funds</p>
          <h2>Deposit</h2>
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
              min="1"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              required
            />
          </div>
          <small>Minimum deposit: KES 1.00.</small>
        </label>
        <label>
          <span>
            M-Pesa phone number <b>*</b>
          </span>
          <div className="input-with-icon">
            <Phone size={18} />
            <input
              type="tel"
              inputMode="numeric"
              value={phoneValue}
              onChange={(event) =>
                setPhone(sanitizePhoneInput(event.target.value))
              }
              pattern={PHONE_PATTERN}
              maxLength={10}
              placeholder={PHONE_PLACEHOLDER}
              required
            />
          </div>
          <small>This number will receive the M-Pesa payment prompt.</small>
        </label>
        <button className="deposit-submit" type="submit" disabled={submitting}>
          {submitting ? "Preparing request..." : "Continue to M-Pesa"}
        </button>
      </form>
    </section>
  );
}
