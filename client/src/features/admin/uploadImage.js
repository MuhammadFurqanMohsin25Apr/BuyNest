import { api } from '../../api/client.js';

const MAX_BYTES = 5 * 1024 * 1024;

// 1. ask our API to sign the upload  2. send the file straight to Cloudinary
export async function uploadImage(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error(`${file.name}: use a JPG, PNG or WebP image`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name}: larger than 5 MB`);

  const { data } = await api('/uploads/signature', { method: 'POST' });
  const form = new FormData();
  Object.entries(data.fields).forEach(([key, value]) => form.append(key, value));
  form.append('file', file);

  const res = await fetch(data.uploadUrl, { method: 'POST', body: form }); // no cookies go to Cloudinary
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error?.message || 'The upload failed');
  return json.secure_url;
}
