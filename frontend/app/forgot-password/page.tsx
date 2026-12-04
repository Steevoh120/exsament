import type { Metadata } from "next";
import { PasswordResetForm } from "../auth/password-reset-form";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return <PasswordResetForm mode="request" />;
}
