type LoadingSpinnerProps = { label?: string }

export function LoadingSpinner({ label = 'Loading' }: LoadingSpinnerProps) {
  return <div className="loading-state" role="status" aria-label={label}><span className="loading-spinner" aria-hidden="true" /><span className="loading-label">{label}</span></div>
}
