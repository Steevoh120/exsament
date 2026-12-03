import { ArrowUpRight, CircleUserRound, Layers3, LineChart } from 'lucide-react'

const steps = [
  { title: 'Create your account', description: 'Sign up and set up your profile to get started.', icon: CircleUserRound },
  { title: 'Choose a plan', description: 'Compare the available packages and select one that suits your budget and timeline.', icon: Layers3 },
  { title: 'Follow your progress', description: 'View your investments and their status from your personal dashboard.', icon: LineChart },
]

export function LandingGuide() {
  return (
    <section className="landing-guide" id="how-it-works">
      <div className="landing-guide-inner">
        <div className="landing-guide-intro">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>A little clarity goes a long way.</h2>
          <p>From choosing a plan to checking in on your progress, keep the important details in view.</p>
          <a href="/register">Get started <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <div className="landing-guide-steps">
          {steps.map(({ title, description, icon: Icon }) => (
            <article className="landing-guide-step" key={title}>
              <span className="landing-guide-icon"><Icon size={21} aria-hidden="true" /></span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </article>
          ))}
        </div>
      </div>
      <p className="landing-guide-note">Before choosing a plan, review its terms and consider your financial situation. Investing involves risk.</p>
    </section>
  )
}
