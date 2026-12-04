"use client";

import { FormEvent, useEffect, useState } from "react";
import useSWR from "swr";
import {
  Copy,
  KeyRound,
  Link2,
  MessageCircle,
  Save,
  UserRound,
} from "lucide-react";
import { DashboardNavigation } from "@/components/dashboard-navigation";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useToast } from "@/components/toast-provider";
import {
  PHONE_HINT,
  PHONE_PATTERN,
  PHONE_PLACEHOLDER,
  sanitizePhoneInput,
} from "@/lib/phone";

type User = {
  name: string;
  phone: string;
  email: string | null;
  referral_code: string;
};
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const fetcher = (url: string) =>
  fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  }).then(async (response) => {
    if (!response.ok) throw new Error("Unable to load profile");
    return response.json() as Promise<User>;
  });

export default function ProfilePage() {
  const { showToast } = useToast();
  const { data: user, error, mutate } = useSWR<User>(`${apiUrl}/user`, fetcher);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setEmail(user.email ?? "");
    }
  }, [user]);
  if (error)
    return (
      <main className="portal-shell">
        <DashboardNavigation />
        <div className="portal-main">
          <p>Unable to load your profile.</p>
        </div>
      </main>
    );
  if (!user)
    return (
      <main className="loading-state">
        <LoadingSpinner label="Loading your profile" />
      </main>
    );

  const referralUrl = `${window.location.origin}/register?ref=${encodeURIComponent(user.referral_code)}`;
  const request = async (path: string, body: Record<string, string>) => {
    const response = await fetch(`${apiUrl}${path}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message ?? "Unable to save changes.");
    return data;
  };
  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await request("/profile", { name, phone, email });
      await mutate();
      showToast("Profile details updated.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to save profile.",
        "error",
      );
    } finally {
      setSavingProfile(false);
    }
  };
  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setSavingPassword(true);
    try {
      await request("/profile/password", {
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      });
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
      showToast("Password updated successfully.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to update password.",
        "error",
      );
    } finally {
      setSavingPassword(false);
    }
  };
  const copyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      showToast("Referral link copied.", "success");
    } catch {
      showToast("Unable to copy referral link.", "error");
    }
  };
  const shareReferral = () =>
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`Join me on Nord Investment: ${referralUrl}`)}`,
      "_blank",
      "noopener,noreferrer",
    );

  return (
    <main className="portal-shell">
      <DashboardNavigation />
      <section className="portal-main">
        <header className="portal-header deposit-header">
          <div className="portal-heading">
            <p className="eyebrow">Account settings</p>
            <h1>Your profile</h1>
            <p>Manage your personal details, security, and referral link.</p>
          </div>
        </header>
        <div className="profile-layout">
          <section className="profile-card">
            <div className="profile-section-heading">
              <span className="profile-icon">
                <UserRound size={19} />
              </span>
              <div>
                <p className="eyebrow">Personal details</p>
                <h2>Profile information</h2>
              </div>
            </div>
            <form className="profile-form" onSubmit={saveProfile}>
              <label>
                Name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>
              <label>
                Phone number
                <input
                  value={phone}
                  onChange={(event) =>
                    setPhone(sanitizePhoneInput(event.target.value))
                  }
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder={PHONE_PLACEHOLDER}
                  pattern={PHONE_PATTERN}
                  minLength={10}
                  maxLength={10}
                  title={PHONE_HINT}
                  required
                />
              </label>
              <label>
                Email address
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  maxLength={255}
                  required
                />
              </label>
              <button className="profile-submit" disabled={savingProfile}>
                <Save size={17} />
                {savingProfile ? "Saving..." : "Save changes"}
              </button>
            </form>
          </section>
          <section className="profile-card">
            <div className="profile-section-heading">
              <span className="profile-icon">
                <KeyRound size={19} />
              </span>
              <div>
                <p className="eyebrow">Account security</p>
                <h2>Change password</h2>
              </div>
            </div>
            <form className="profile-form" onSubmit={savePassword}>
              <label>
                Current password
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                />
              </label>
              <label>
                New password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={4}
                  required
                />
              </label>
              <label>
                Confirm new password
                <input
                  type="password"
                  value={passwordConfirmation}
                  onChange={(event) =>
                    setPasswordConfirmation(event.target.value)
                  }
                  minLength={4}
                  required
                />
              </label>
              <button className="profile-submit" disabled={savingPassword}>
                {savingPassword ? "Updating..." : "Update password"}
              </button>
            </form>
          </section>
          <section className="profile-card referral-profile-card">
            <div className="profile-section-heading">
              <span className="profile-icon">
                <Link2 size={19} />
              </span>
              <div>
                <p className="eyebrow">Invite and earn</p>
                <h2>Your referral link</h2>
              </div>
            </div>
            <p className="profile-muted">
              Share your link with friends and family.
            </p>
            <div className="profile-referral-url">
              <span>{referralUrl}</span>
              <button onClick={copyReferral} aria-label="Copy referral link">
                <Copy size={16} />
              </button>
            </div>
            <button className="profile-whatsapp" onClick={shareReferral}>
              <MessageCircle size={17} /> Share on WhatsApp
            </button>
          </section>
        </div>
      </section>
    </main>
  );
}
