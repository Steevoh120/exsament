"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { BrandMark } from "@/components/brand-mark";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

type Props =
  | { mode: "request" }
  | { mode: "reset"; token: string; email: string };

export function PasswordResetForm(props: Props) {
  const isReset = props.mode === "reset";
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const linkIsIncomplete = isReset && (!props.token || !props.email);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setMessage("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload =
      props.mode === "reset"
        ? {
            token: props.token,
            email: props.email,
            password: form.get("password"),
            password_confirmation: form.get("password_confirmation"),
          }
        : { login: form.get("login") };

    try {
      const response = await fetch(
        `${API_URL}/${isReset ? "reset-password" : "forgot-password"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 422 && data.errors) {
          setFieldErrors(data.errors);
          throw new Error("Please correct the highlighted fields.");
        }
        throw new Error(
          data.message ?? "Unable to complete this request. Please try again.",
        );
      }
      setMessage(data.message ?? "Done.");
      setDone(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link href="/" className="auth-brand">
          <BrandMark size={34} />
          <span className="brand-name">
            {process.env.NEXT_PUBLIC_WEBSITE_NAME ?? "Investment"}
          </span>
        </Link>
        <div className="auth-copy">
          <p className="eyebrow">Account recovery</p>
          <h1>{isReset ? "Choose a new password" : "Reset your password"}</h1>
          <p>
            {isReset
              ? "Enter a new password for your account."
              : "Enter the phone number or email on your account and we will email you a reset link."}
          </p>
        </div>

        {linkIsIncomplete ? (
          <>
            <div className="auth-alert auth-alert-top" role="alert">
              <p>
                This reset link is incomplete or invalid. Please request a new
                one.
              </p>
            </div>
            <p className="auth-switch">
              <Link href="/forgot-password">Request a new link</Link>
            </p>
          </>
        ) : done ? (
          <>
            <p className="auth-message success" role="status">
              {message}
            </p>
            {isReset && (
              <p className="auth-switch">
                <Link href="/login">Continue to sign in</Link>
              </p>
            )}
          </>
        ) : (
          <>
            <form onSubmit={submit} className="auth-form">
              {error && (
                <div className="auth-alert auth-alert-top" role="alert">
                  <p>{error}</p>
                </div>
              )}
              {isReset ? (
                <>
                  <label>
                    <span className="field-label">
                      New password <span aria-hidden="true">*</span>
                    </span>
                    <input
                      name="password"
                      type="password"
                      placeholder="At least 4 characters"
                      autoComplete="new-password"
                      required
                      minLength={4}
                    />
                    {fieldErrors.password && (
                      <small className="field-error">
                        {fieldErrors.password[0]}
                      </small>
                    )}
                  </label>
                  <label>
                    <span className="field-label">
                      Confirm new password <span aria-hidden="true">*</span>
                    </span>
                    <input
                      name="password_confirmation"
                      type="password"
                      placeholder="Re-enter your new password"
                      autoComplete="new-password"
                      required
                      minLength={4}
                    />
                  </label>
                </>
              ) : (
                <label>
                  <span className="field-label">
                    Phone number or email <span aria-hidden="true">*</span>
                  </span>
                  <input
                    name="login"
                    type="text"
                    placeholder="07XXXXXXXX or you@example.com"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    maxLength={255}
                  />
                  {fieldErrors.login && (
                    <small className="field-error">
                      {fieldErrors.login[0]}
                    </small>
                  )}
                </label>
              )}
              <button type="submit" disabled={loading}>
                {loading
                  ? "Please wait…"
                  : isReset
                    ? "Reset password"
                    : "Send reset link"}
              </button>
            </form>
            <p className="auth-switch">
              Remembered it? <Link href="/login">Back to sign in</Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
