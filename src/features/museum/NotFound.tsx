import { Link } from '@tanstack/react-router'
export function NotFound({ what = 'page' }: { what?: string }) {
  return <div className="card p-8 text-center"><h1 className="h-section">We couldn't find that {what}</h1><p><Link to="/">Back to the overview</Link></p></div>
}
