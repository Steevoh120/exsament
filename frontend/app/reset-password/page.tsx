import type { Metadata } from "next";
import { PasswordResetForm } from "../auth/password-reset-form";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const { token = "", email = "" } = await searchParams;
  return <PasswordResetForm mode="reset" token={token} email={email} />;
}
