"use client";

import { Mail, MessageCircle, Phone, X } from "lucide-react";
import { useState } from "react";

type SupportButtonProps = {
  email: string;
  phone: string;
  whatsappPhone: string;
};

export function SupportButton({
  email,
  phone,
  whatsappPhone,
}: SupportButtonProps) {
  const [open, setOpen] = useState(false);
  const whatsappUrl = `https://wa.me/${whatsappPhone.replace(/\D/g, "")}`;

  return (
    <div className="support-widget">
      {open && (
        <section className="support-card" aria-label="Contact support">
          <div className="support-card-header">
            <div>
              <p className="eyebrow">Need help?</p>
              <h2>Contact support</h2>
            </div>
            <button
              className="support-close"
              onClick={() => setOpen(false)}
              aria-label="Close support options"
            >
              <X size={18} />
            </button>
          </div>
          <p className="support-copy">
            We&apos;re here to help with your account and investment questions.
          </p>
          <p className="support-phone-note">
            Include your registered phone number for us to help you faster.
          </p>
          <div className="support-contacts">
            <a href={`mailto:${email}`}>
              <Mail size={17} />
              <span>{email}</span>
            </a>
            <a href={`tel:${phone}`}>
              <Phone size={17} />
              <span>{phone}</span>
            </a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle size={17} />
              <span>{whatsappPhone}</span>
            </a>
          </div>
        </section>
      )}
      <button
        className="support-button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Close support options" : "Open support options"}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        <span>Support</span>
      </button>
    </div>
  );
}
