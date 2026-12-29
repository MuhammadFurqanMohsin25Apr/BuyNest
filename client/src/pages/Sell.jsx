import { useState } from 'react';
import { Link } from 'react-router';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Field from '../components/ui/Field.jsx';
import { useApply, useMyApplication } from '../features/sellers/useSellers.js';
import { useTitle } from '../hooks/useTitle.js';
import { useAuthStore } from '../stores/authStore.js';

export default function Sell() {
  useTitle('Sell on BuyNest');
  const role = useAuthStore((s) => s.user.role);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const { data: seller, error, isPending, refetch } = useMyApplication();

  let body;
  if (role === 'admin') body = <p>Admin accounts run the store and do not need to apply.</p>;
  else if (isPending) body = <p role="status">Loading…</p>;
  else if (error) body = <ErrorMessage error={error} onRetry={refetch} />;
  else if (seller?.status === 'approved') {
    body = role === 'seller' ? (
      <p>Your shop <strong>{seller.shopName}</strong> is open. <Link to="/seller" className="underline">Go to your shop</Link></p>
    ) : (
      // approved while this tab was open: the session still says customer
      <p><strong>{seller.shopName}</strong> was approved. <button type="button" className="underline" onClick={fetchMe}>Open your shop</button></p>
    );
  } else if (seller?.status === 'pending') {
    body = <p>Thanks. <strong>{seller.shopName}</strong> is waiting for review; this page will show when it is approved.</p>;
  } else body = <ApplyForm previous={seller} />;

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-4xl">Sell on BuyNest</h1>
      <p className="mt-3">Tell us about your shop. Once approved you can list products and send your own orders.</p>
      <div className="mt-8">{body}</div>
    </div>
  );
}

function ApplyForm({ previous }) {
  const apply = useApply();
  const [values, setValues] = useState({
    shopName: previous?.shopName ?? '',
    phone: previous?.phone ?? '',
    city: previous?.city ?? '',
    about: previous?.about ?? '',
  });
  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));
  const fieldError = (name) => apply.error?.errors?.[name]?.[0];

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        apply.mutate(values);
      }}
    >
      {previous && <p className="border-l-2 border-rust pl-4">Your last application was not approved. You can update it and send it again.</p>}
      <Field label="Shop name" name="shopName" value={values.shopName} onChange={set('shopName')} error={fieldError('shopName')} />
      <Field label="Phone" name="phone" type="tel" value={values.phone} onChange={set('phone')} error={fieldError('phone')} />
      <Field label="City" name="city" value={values.city} onChange={set('city')} error={fieldError('city')} />
      <label className="block text-sm">
        What will you sell?
        <textarea name="about" rows={4} maxLength={500} value={values.about} onChange={set('about')} className="mt-1 w-full border border-line bg-transparent px-3 py-2" />
        {fieldError('about') && <span className="text-rust">{fieldError('about')}</span>}
      </label>
      {apply.error && !apply.error.errors && <p role="alert" className="text-rust">{apply.error.message}</p>}
      <button type="submit" disabled={apply.isPending} className="btn btn-primary w-full py-3">
        {apply.isPending ? 'Sending…' : 'Send application'}
      </button>
    </form>
  );
}
