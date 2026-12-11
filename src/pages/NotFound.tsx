import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="eyebrow mb-2">404</p>
      <h1 className="text-5xl font-bold text-white">Page not found</h1>
      <p className="mt-2 text-gray-400">That page skipped leg day.</p>
      <Link to="/" className="mt-6 inline-flex h-12 items-center rounded-xl bg-lime px-6 font-display text-sm font-bold uppercase tracking-wider text-ink-950">
        Back to dashboard
      </Link>
    </div>
  );
}
