import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="py-12">
      <p className="text-sm text-moss">404</p>
      <h1 className="mt-2 text-4xl">This page flew the nest.</h1>
      <p className="mt-3">The link may be old, or the address has a typo.</p>
      <Link to="/" className="mt-6 inline-block underline underline-offset-4">Back to the home page</Link>
    </div>
  );
}
