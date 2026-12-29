import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Field from '../../components/ui/Field.jsx';
import ImageUploader from '../../features/admin/ImageUploader.jsx';
import { useAdminProduct, useSaveProduct } from '../../features/admin/useAdmin.js';
import { useDashboardBase } from '../../features/sellers/useDashboardBase.js';
import { useCategories } from '../../features/catalog/useCategories.js';
import { useTitle } from '../../hooks/useTitle.js';
import NotFound from '../NotFound.jsx';

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const toCents = (dollars) => Math.round(Number(dollars) * 100);
const toDollars = (cents) => (cents ? String(cents / 100) : '');
let rowId = 0;
const newVariant = () => ({ key: `new-${++rowId}`, sku: '', label: '', stock: '0' });

export default function ProductForm() {
  const { id } = useParams();
  const { data: product, error, isFetching, refetch } = useAdminProduct(id);
  useTitle(id ? 'Admin · Edit product' : 'Admin · New product');

  if (id && !product) {
    if (error?.status === 404 || error?.status === 400) return <NotFound />;
    if (error) return <ErrorMessage error={error} onRetry={refetch} />;
    return <p role="status">Loading product…</p>;
  }
  // the key rebuilds the form from fresh data after a "changed since you opened it" reload
  return <Form key={product?.updatedAt ?? 'new'} product={product} reload={refetch} reloading={isFetching} />;
}

function Form({ product, reload, reloading }) {
  const navigate = useNavigate();
  const dashboard = useDashboardBase();
  const { data: categories = [] } = useCategories();
  const save = useSaveProduct(product?._id);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState(product?.images ?? []);
  const [values, setValues] = useState({
    title: product?.title ?? '',
    description: product?.description ?? '',
    price: toDollars(product?.price),
    compareAtPrice: toDollars(product?.compareAtPrice),
    category: product?.category ?? '',
    isActive: product?.isActive ?? true,
  });
  const [variants, setVariants] = useState(
    () => product?.variants.map((v) => ({ ...v, key: v.sku, stock: String(v.stock) })) ?? [newVariant()]
  );

  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setVariant = (key, name, value) => setVariants((list) => list.map((v) => (v.key === key ? { ...v, [name]: value } : v)));
  const fieldError = (name) => save.error?.errors?.[name]?.[0];

  const onSubmit = (e) => {
    e.preventDefault();
    const base = slugify(values.title);
    const body = {
      title: values.title,
      description: values.description,
      price: toCents(values.price),
      compareAtPrice: values.compareAtPrice ? toCents(values.compareAtPrice) : null,
      category: values.category,
      isActive: values.isActive,
      images,
      // existing SKUs never change (carts point at them); new ones come from the title and label
      variants: variants.map((v) => ({
        sku: v.sku || `${base}-${slugify(v.label)}`.slice(0, 60),
        label: v.label,
        stock: Number(v.stock),
      })),
      ...(product && { updatedAt: product.updatedAt }),
    };
    save.mutate(body, { onSuccess: () => navigate(`${dashboard}/products`) });
  };

  // messages for fields that have no input of their own, e.g. "variants.0.sku"
  const otherErrors = Object.entries(save.error?.errors ?? {}).filter(([k]) => k.startsWith('variants'));
  const box = 'mt-1 w-full border border-line bg-transparent px-3 py-2';

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-3xl space-y-8">
      <div>
        <Link to={`${dashboard}/products`} className="text-sm underline underline-offset-4">All products</Link>
        <h1 className="mt-2 text-3xl">{product ? product.title : 'New product'}</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="sm:col-span-2" label="Title" name="title" value={values.title} onChange={set('title')} error={fieldError('title')} />
        <label className="block text-sm sm:col-span-2">
          Description
          <textarea rows={4} name="description" value={values.description} onChange={set('description')} className={box} />
          {fieldError('description') && <span className="text-rust">{fieldError('description')}</span>}
        </label>
        <Field label="Price (Rs)" name="price" type="number" min="0" step="1" value={values.price} onChange={set('price')} error={fieldError('price')} />
        <Field label="Original price (Rs)" name="compareAtPrice" type="number" min="0" step="1" value={values.compareAtPrice} onChange={set('compareAtPrice')} hint="Only for a sale; leave empty otherwise" error={fieldError('compareAtPrice')} />
        <label className="block text-sm">
          Category
          <select name="category" value={values.category} onChange={set('category')} className={`${box} select`}>
            <option value="">Choose…</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          {fieldError('category') && <span className="text-rust">{fieldError('category')}</span>}
        </label>
        <label className="flex items-center gap-2 self-end py-2 text-sm">
          <input type="checkbox" className="accent-moss" checked={values.isActive} onChange={set('isActive')} />
          Visible in the shop
        </label>
      </div>

      <ImageUploader images={images} onChange={setImages} onBusy={setUploading} error={fieldError('images')} />

      <fieldset>
        <legend className="font-display text-xl">Options and stock</legend>
        <ul className="mt-3 space-y-3">
          {variants.map((v, i) => (
            <li key={v.key} className="flex flex-wrap items-end gap-3">
              <Field label="Option name" name={`label-${i}`} value={v.label} onChange={(e) => setVariant(v.key, 'label', e.target.value)} />
              <Field className="w-28" label="Stock" name={`stock-${i}`} type="number" min="0" step="1" value={v.stock} onChange={(e) => setVariant(v.key, 'stock', e.target.value)} />
              {variants.length > 1 && (
                <button type="button" className="py-2 text-sm underline" onClick={() => setVariants(variants.filter((x) => x.key !== v.key))}>
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
        <button type="button" className="mt-3 text-sm underline underline-offset-4" onClick={() => setVariants([...variants, newVariant()])}>
          Add another option
        </button>
        {otherErrors.map(([k, messages]) => <p key={k} className="mt-2 text-sm text-rust">{k}: {messages[0]}</p>)}
      </fieldset>

      {save.error && (
        <div role="alert" className="text-rust">
          <p>{save.error.message}</p>
          {save.error.status === 409 && product && (
            <button type="button" className="underline" disabled={reloading} onClick={() => reload()}>Reload the latest version</button>
          )}
        </div>
      )}
      <button type="submit" disabled={save.isPending || uploading} className="btn btn-primary px-8 py-3">
        {save.isPending ? 'Saving…' : uploading ? 'Waiting for photos…' : 'Save product'}
      </button>
    </form>
  );
}
