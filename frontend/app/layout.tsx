import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/toast-provider";
import { SupportButton } from "@/components/support-button";
import { SiteFooter } from "@/components/site-footer";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

const websiteName = process.env.NEXT_PUBLIC_WEBSITE_NAME ?? "Investment";
const supportEmail =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";
const supportPhone =
  process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? "+254 700 000 000";
const supportWhatsapp =
  process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? supportPhone;

export const metadata: Metadata = {
  title: `${websiteName} | Invest with intention`,
  description: `Explore thoughtful investment packages and build your next chapter with ${websiteName}.`,
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f1f2f1",
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`bg-background ${geist.variable}`}>
      <body>
        <ToastProvider>
          {children}
          <SiteFooter />
          <SupportButton
            email={supportEmail}
            phone={supportPhone}
            whatsappPhone={supportWhatsapp}
          />
        </ToastProvider>
      </body>
    </html>
  );
}
