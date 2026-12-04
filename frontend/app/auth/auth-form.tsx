"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { LoadingSpinner } from "@/components/loading-spinner";
import {
  PHONE_HINT,
  PHONE_PATTERN,
  PHONE_PLACEHOLDER,
  sanitizePhoneInput,
} from "@/lib/phone";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [referrerName, setReferrerName] = useState("");
  const router = useRouter();
  const isRegister = mode === "register";

  useEffect(() => {
    if (!isRegister) return;
    const referralCode = new URLSearchParams(window.location.search).get("ref");
    if (!referralCode) return;
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"}/referrals/lookup?code=${encodeURIComponent(referralCode)}`,
      { headers: { Accept: "application/json" } },
    )
      .then(async (response) => {
        if (!response.ok) {
          router.replace("/register");
          return;
        }
        const data = await response.json();
        setReferrerName(data.name);
      })
      .catch(() => router.replace("/register"));
  }, [isRegister, router]);

  useEffect(() => {
    let active = true;
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"}/user`,
      { credentials: "include", headers: { Accept: "application/json" } },
    )
      .then((response) => {
        if (response.ok) {
          router.replace("/dashboard");
          return;
        }
        if (active) setCheckingAuth(false);
      })
      .catch(() => {
        if (active) setCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setMessage("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload = isRegister
      ? {
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          password: form.get("password"),
          password_confirmation: form.get("password_confirmation"),
          referral_code: new URLSearchParams(window.location.search).get("ref"),
        }
      : {
          login: String(form.get("login") ?? "").trim(),
          password: form.get("password"),
        };
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"}/${isRegister ? "register" : "login"}`,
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
      router.push("/dashboard");
      router.refresh();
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

  if (checkingAuth) {
    return (
      <main className="auth-page auth-page-loading" aria-busy="true">
        <LoadingSpinner label="Checking your session" />
      </main>
    );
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
          <p className="eyebrow">
            {isRegister ? "Start investing" : "Welcome back"}
          </p>
          <h1>
            {isRegister ? "Create your account" : "Sign in to your portfolio"}
          </h1>
          {isRegister && referrerName && (
            <p className="referrer-notice">
              You were referred by: {referrerName}
            </p>
          )}
          <p>
            {isRegister
              ? "Build a clearer path to your financial goals."
              : "Keep track of your investments, returns, and opportunities."}
          </p>
        </div>
        <form onSubmit={submit} className="auth-form">
          {error && (
            <div className="auth-alert auth-alert-top" role="alert">
              <p>{error}</p>
            </div>
          )}
          {isRegister && (
            <label>
              <span className="field-label">
                Name <span aria-hidden="true">*</span>
              </span>
              <input name="name" placeholder="Enter your name" required />
              {fieldErrors.name && (
                <small className="field-error">{fieldErrors.name[0]}</small>
              )}
            </label>
          )}
          {isRegister ? (
            <>
              <label>
                <span className="field-label">
                  Phone number <span aria-hidden="true">*</span>
                </span>
                <input
                  name="phone"
                  type="tel"
                  placeholder={PHONE_PLACEHOLDER}
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  pattern={PHONE_PATTERN}
                  minLength={10}
                  maxLength={10}
                  aria-describedby="phone-format"
                  onChange={(event) => {
                    event.currentTarget.value = sanitizePhoneInput(
                      event.currentTarget.value,
                    );
                  }}
                />
                <small id="phone-format">{PHONE_HINT}</small>
                {fieldErrors.phone && (
                  <small className="field-error">{fieldErrors.phone[0]}</small>
                )}
              </label>
              <label>
                <span className="field-label">
                  Email address <span aria-hidden="true">*</span>
                </span>
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  maxLength={255}
                />
                {fieldErrors.email && (
                  <small className="field-error">{fieldErrors.email[0]}</small>
                )}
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
                <small className="field-error">{fieldErrors.login[0]}</small>
              )}
            </label>
          )}
          <label>
            <span className="field-label">
              Password <span aria-hidden="true">*</span>
            </span>
            <input
              name="password"
              type="password"
              placeholder="At least 4 characters"
              required
              minLength={4}
            />
            {fieldErrors.password && (
              <small className="field-error">{fieldErrors.password[0]}</small>
            )}
          </label>
          {isRegister && (
            <label>
              <span className="field-label">
                Confirm password <span aria-hidden="true">*</span>
              </span>
              <input
                name="password_confirmation"
                type="password"
                placeholder="Re-enter your password"
                required
                minLength={4}
              />
              {fieldErrors.password_confirmation && (
                <small className="field-error">
                  {fieldErrors.password_confirmation[0]}
                </small>
              )}
            </label>
          )}
          {!isRegister && (
            <p className="auth-forgot">
              <Link href="/forgot-password">Forgot password?</Link>
            </p>
          )}
          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait…"
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>
        {message && (
          <p className="auth-message success" role="status">
            {message}
          </p>
        )}
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to the platform?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </main>
  );
}
