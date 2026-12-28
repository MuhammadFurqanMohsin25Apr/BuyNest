// Temporary page for Step 9: proves fonts, tokens, proxy, query and auth wiring. Replaced in Step 10.
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';
import { useAuthStore } from '../stores/authStore.js';

export default function SetupCheck() {
  const { status, user } = useAuthStore();
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => api('/categories', { signal }),
  });

  const session = {
    loading: 'Checking your session…',
    guest: 'Browsing as a guest',
    authed: `Signed in as ${user?.name}`,
    error: 'Could not check your session',
  }[status];

  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <p className="text-sm text-moss">{session}</p>
      <h1 className="mt-4 text-5xl leading-tight sm:text-6xl">
        Everything you need,
        <br />
        all in one <em className="text-terracotta">nest</em>.
      </h1>

      <section className="mt-14 border-t border-line">
        {categories.isPending && <p className="py-4">Loading categories…</p>}
        {categories.isError && (
          <p className="py-4" role="alert">
            {categories.error.message}{' '}
            <button type="button" className="underline" onClick={() => categories.refetch()}>
              Try again
            </button>
          </p>
        )}
        {categories.data && (
          <ul>
            {categories.data.data.categories.map((c) => (
              <li key={c._id} className="border-b border-line py-4 font-display text-2xl">
                {c.name}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
