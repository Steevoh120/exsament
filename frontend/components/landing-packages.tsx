import { ArrowRight } from 'lucide-react'

export interface LandingPackage {
  uuid: string
  name: string
  description?: string | null
  minimum_amount: number
  maximum_amount?: number | null
  return_rate: number
  duration_days: number
}

export function LandingPackages({ packages, email }: { packages: LandingPackage[]; email: string }) {
  return (
    <section className="landing-section landing-packages" id="packages">
      <div className="package-section-heading">
        <div className="section-heading">
          <p className="eyebrow">CHOOSE YOUR PATH</p>
          <h2>A plan for your next step.</h2>
        </div>
        <p>Compare the minimum, return rate, and duration to find a package that fits your goals.</p>
      </div>
      <div className="package-grid">
        {packages.length ? packages.map((item) => (
          <article className="package-card" key={item.uuid}>
            <div className="package-card-heading">
              <span className="package-card-label">INVESTMENT PLAN</span>
              <h3>{item.name}</h3>
              {item.description && <p>{item.description}</p>}
            </div>
            <div className="package-rate"><strong>{item.return_rate}%</strong><span>return rate</span></div>
            <dl>
              <div><dt>Minimum</dt><dd>KES {Number(item.minimum_amount).toLocaleString('en-KE')}</dd></div>
              <div><dt>Duration</dt><dd>{item.duration_days} {Number(item.duration_days) === 1 ? 'day' : 'days'}</dd></div>
            </dl>
            <a href="/register" aria-label={`Choose ${item.name}`}><span>Choose plan</span><ArrowRight size={17} aria-hidden="true" /></a>
          </article>
        )) : <div className="package-empty">Investment packages are currently unavailable. Contact us at <a href={`mailto:${email}`}>{email}</a> for more information.</div>}
      </div>
    </section>
  )
}
