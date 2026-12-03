import { ArrowRight, ShieldCheck } from 'lucide-react'
import { LandingHeader } from '@/components/landing-header'
import { LandingPackages, type LandingPackage } from '@/components/landing-packages'
import { LandingGuide } from '@/components/landing-guide'

async function getPackages(): Promise<LandingPackage[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api'
  try {
    const response = await fetch(`${apiUrl}/packages`, { cache: 'no-store' })
    if (!response.ok) return []
    return response.json()
  } catch { return [] }
}

export default async function HomePage() {
  const siteName = process.env.NEXT_PUBLIC_WEBSITE_NAME ?? 'Nord Investment'
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? 'support@example.com'
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE ?? process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? '+254 700 000 000'
  const packages = await getPackages()

  return <main className="landing-page">
    <LandingHeader siteName={siteName} email={email} />
    <section className="landing-hero"><div className="landing-hero-copy"><p className="eyebrow">BUILD YOUR NEXT CHAPTER</p><h1>Make your money work with <em>intention.</em></h1><p className="landing-lede">Simple investment packages designed to help you grow steadily, with a clear view of your progress from day one.</p><div className="landing-actions"><a className="landing-primary" href="/register">Start investing <ArrowRight size={17} /></a><a className="landing-secondary" href="#packages">Explore packages</a></div><div className="landing-trust"><ShieldCheck size={18} /> Clear terms. Thoughtful growth. No guesswork.</div></div><div className="landing-hero-card"><span className="hero-card-label">A calmer way to invest</span><strong>Grow with<br />a plan.</strong><div className="hero-card-line" /><span>Built for your next move</span></div></section>
    <section className="landing-proof"><div><strong>Simple by design</strong><span>Choose a package that fits your goals.</span></div><div><strong>Made for progress</strong><span>Track your investment in one place.</span></div><div><strong>Here when needed</strong><span><a href={`tel:${phone}`}>{phone}</a></span></div></section>
    <LandingPackages packages={packages} email={email} />
    <LandingGuide />
    <section className="landing-section landing-faq" id="faqs"><div className="section-heading"><p className="eyebrow">COMMON QUESTIONS</p><h2>Everything you need to start with confidence.</h2></div><div className="faq-list"><details open><summary>How do I choose an investment package?</summary><p>Review each package&apos;s minimum amount, return rate, and duration, then choose the option that fits your goals and budget.</p></details><details><summary>How do I get started?</summary><p>Create an account, complete your profile, and select an investment package from the available options.</p></details><details><summary>Can I track my investment?</summary><p>Yes. Your dashboard shows your balance, active investments, returns, and investment history in one place.</p></details><details><summary>How can I contact support?</summary><p>Reach us at <a href={`mailto:${email}`}>{email}</a> or call <a href={`tel:${phone}`}>{phone}</a>.</p></details></div></section>
    <section className="landing-cta"><p className="eyebrow">START WITH CLARITY</p><h2>Your next move can be a thoughtful one.</h2><a className="landing-primary" href="/register">Create your account <ArrowRight size={17} /></a></section>
    <footer className="landing-footer"><span>© {new Date().getFullYear()} {siteName}</span><a href={`mailto:${email}`}>{email}</a><a href={`tel:${phone}`}>{phone}</a></footer>
  </main>
}
