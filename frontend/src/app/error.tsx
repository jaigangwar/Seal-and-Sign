'use client';

export default function PublicError({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl px-6 py-16"><h1 className="font-serif text-3xl">Service information is temporarily unavailable</h1>
    <p className="my-4">Please try again to load current details.</p><button onClick={reset} className="rounded-full bg-espresso px-5 py-2 text-ivory">Retry</button></main>;
}
