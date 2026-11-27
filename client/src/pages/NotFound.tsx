import { Link } from 'react-router-dom';
import { useSeo } from '../useSeo';
export default function NotFound() {
  useSeo('Page not found');
  return <section className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-4xl font-extrabold text-navy">Page not found</h1><p className="mt-3">The page you are looking for does not exist or has moved.</p><Link to="/" className="mt-6 inline-block bg-amber text-navy font-bold px-6 py-3 rounded">Go to the homepage</Link></section>;
}
