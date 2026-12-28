export default function ErrorMessage({ error, onRetry }) {
  return (
    <div role="alert" className="border-y border-line py-8">
      <p>{error.message}</p>
      <button type="button" onClick={onRetry} className="mt-3 underline underline-offset-4">
        Try again
      </button>
    </div>
  );
}
