export default function Status({ state, empty, count }: { state: string; empty: string; count: number }) {
  if (state === 'loading') return <p className="mt-6">Loading…</p>;
  if (state === 'error') return <p role="alert" className="mt-6 text-red-700">This could not be loaded. Check that the API is running and try again.</p>;
  return count === 0 ? <p className="mt-6 text-ink/70">{empty}</p> : null;
}
