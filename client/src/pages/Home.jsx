import { Link } from 'react-router';

// Placeholder hero: the full home page arrives in Step 11.
export default function Home() {
  return (
    <div className="py-8">
      <h1 className="text-[2.5rem] leading-tight sm:text-7xl">
        Everything you need,
        <br />
        all in one <em className="text-terracotta">nest</em>.
      </h1>
      <Link to="/shop" className="mt-10 inline-block bg-moss px-6 py-3 text-oat hover:bg-bark">
        Shop the collection
      </Link>
    </div>
  );
}
