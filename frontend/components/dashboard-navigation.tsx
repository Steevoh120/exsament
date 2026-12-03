"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronRight,
  CreditCard,
  History,
  Landmark,
  LogOut,
  Menu,
  PanelLeftClose,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { label: "Deposit", href: "/deposit", icon: CreditCard },
  { label: "Withdraw", href: "/withdraw", icon: Wallet },
  { label: "Investments", href: "/investments", icon: Landmark },
  { label: "Investment history", href: "/investments/history", icon: History },
  { label: "Referrals", href: "/referrals", icon: Users },
  { label: "Profile", href: "/profile", icon: UserRound },
];

export function DashboardNavigation() {
  const [open, setOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  async function logout() {
    await fetch(`${apiUrl}/logout`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    router.replace("/login");
  }
  const [collapsed, setCollapsed] = useState(false);
  const websiteName = process.env.NEXT_PUBLIC_WEBSITE_NAME ?? "Investment";

  return (
    <>
      <button
        className={`mobile-menu-button ${open ? "is-open" : ""}`}
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={23} />
      </button>
      <aside
        className={`portal-sidebar ${collapsed ? "is-collapsed" : ""} ${open ? "is-open" : ""}`}
      >
        <div className="portal-brand">
          <span className="brand-symbol">
            <i />
            <i />
            <i />
            <i />
          </span>
          <strong>{websiteName}</strong>
          <button
            className="sidebar-close"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="portal-nav" aria-label="Main navigation">
          {navItems.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`portal-nav-item ${pathname === href || (href === "/investments/history" && pathname.startsWith(`${href}/`)) ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
              <ChevronRight className="nav-chevron" size={16} />
            </Link>
          ))}
        </nav>
        <button
          className="portal-logout"
          onClick={() => setShowLogoutConfirm(true)}
        >
          <LogOut size={18} /> <span>Log out</span>
        </button>
      </aside>
      {open && (
        <button
          className="portal-scrim"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        />
      )}
      {showLogoutConfirm && (
        <div
          className="logout-confirm-backdrop"
          role="presentation"
          onMouseDown={() => setShowLogoutConfirm(false)}
        >
          <div
            className="logout-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="logout-confirm-icon">
              <LogOut size={22} />
            </div>
            <h2 id="logout-confirm-title">Log out?</h2>
            <p>Are you sure you want to log out of your account?</p>
            <div className="logout-confirm-actions">
              <button
                className="logout-cancel"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </button>
              <button className="logout-confirm" onClick={logout}>
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        className="desktop-collapse"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <PanelLeftClose size={20} />
      </button>
    </>
  );
}
