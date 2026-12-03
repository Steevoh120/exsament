"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

export function LandingHeader({
  siteName,
  email,
}: {
  siteName: string;
  email: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"}/user`,
      {
        credentials: "include",
        headers: { Accept: "application/json" },
      },
    )
      .then((response) => setLoggedIn(response.ok))
      .catch(() => setLoggedIn(false));
  }, []);

  const links = [
    ["Packages", "#packages"],
    ["How it works", "#how-it-works"],
    ["FAQs", "#faqs"],
    ["Contact", `mailto:${email}`],
  ];

  return (
    <header className="landing-header">
      <nav className="landing-nav" aria-label="Main navigation">
        <a className="landing-brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          {siteName}
        </a>
        <div className={`landing-nav-links ${menuOpen ? "is-open" : ""}`}>
          {links.map(([label, href]) => (
            <a href={href} key={label} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
        </div>
        <div className="landing-nav-actions">
          <a
            className="landing-login"
            href={loggedIn ? "/dashboard" : "/login"}
          >
            {loggedIn ? "Dashboard" : "Log in"} <ArrowRight size={16} />
          </a>
          {!loggedIn && (
            <a className="landing-register" href="/register">
              Register
            </a>
          )}
          <button
            className="landing-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>
    </header>
  );
}
