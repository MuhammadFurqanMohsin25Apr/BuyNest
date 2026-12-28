import { useState } from 'react';
import { sized } from '../../lib/image.js';
import { uploadImage } from './uploadImage.js';

const MAX_IMAGES = 8;

export default function ImageUploader({ images, onChange, onBusy, error }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const add = async (e) => {
    const files = [...e.target.files].slice(0, MAX_IMAGES - images.length);
    e.target.value = ''; // so the same file can be chosen again
    setBusy(true);
    onBusy(true);
    setProblem('');
    for (const file of files) {
      try {
        const url = await uploadImage(file);
        onChange((current) => [...current, url]);
      } catch (err) {
        setProblem(err.message);
      }
    }
    setBusy(false);
    onBusy(false);
  };

  return (
    <fieldset>
      <legend className="font-display text-xl">Photos</legend>
      <p className="text-sm text-bark/60">The first is the main photo, the second shows on hover. Up to {MAX_IMAGES}.</p>
      <ul className="mt-3 flex flex-wrap gap-4">
        {images.map((url, i) => (
          <li key={url} className="w-28">
            <img src={sized(url, 240)} alt={`Photo ${i + 1}`} className="aspect-[9/11] w-full bg-line object-cover" />
            <div className="mt-1 flex justify-between text-xs">
              {i === 0 ? (
                <span className="text-moss">Main</span>
              ) : (
                <button type="button" className="underline" onClick={() => onChange([url, ...images.filter((u) => u !== url)])}>
                  Make main
                </button>
              )}
              <button type="button" className="underline" onClick={() => onChange(images.filter((u) => u !== url))}>
                Remove
              </button>
            </div>
          </li>
        ))}
        {images.length < MAX_IMAGES && (
          <li>
            <label className="flex aspect-[9/11] w-28 cursor-pointer items-center justify-center border border-dashed border-bark/40 p-2 text-center text-sm hover:border-bark has-focus-visible:outline-2 has-focus-visible:outline-moss">
              {busy ? 'Uploading…' : 'Add photos'}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={add} className="sr-only" />
            </label>
          </li>
        )}
      </ul>
      {(problem || error) && <p role="alert" className="mt-2 text-sm text-terracotta">{problem || error}</p>}
    </fieldset>
  );
}
