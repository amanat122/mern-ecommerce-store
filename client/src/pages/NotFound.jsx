import { Link } from 'react-router-dom';
import PageMotion from '../components/PageMotion.jsx';

export default function NotFound() {
  return (
    <PageMotion className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600">404</p>
      <h1 className="mt-4 font-display text-4xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-3 text-gray-600">The page you are looking for does not exist or was moved.</p>
      <Link to="/" className="mt-8 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-8 py-3 text-sm font-semibold text-white hover:shadow-lg">
        Back home
      </Link>
    </PageMotion>
  );
}
