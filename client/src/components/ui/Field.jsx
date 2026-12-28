import { useId } from 'react';

// Label + input + the server's validation message, wired up for screen readers.
export default function Field({ label, error, hint, className = '', ...input }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm">{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`mt-1 w-full border bg-transparent px-3 py-2 ${error ? 'border-terracotta' : 'border-line'}`}
        {...input}
      />
      {note && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${error ? 'text-terracotta' : 'text-bark/60'}`}>
          {note}
        </p>
      )}
    </div>
  );
}
