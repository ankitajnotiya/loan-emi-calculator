"use client";

import { CircleAlert, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="error-screen">
      <section className="error-card">
        <span className="error-icon">
          <CircleAlert size={24} />
        </span>
        <span className="section-index">CALCULATOR ERROR</span>
        <h1>That didn&apos;t go to plan.</h1>
        <p>Something went wrong while loading this page. You can try again.</p>
        {error.digest && <p className="error-reference">Reference: {error.digest}</p>}
        <button
          type="button"
          onClick={() => reset()}
        >
          <RotateCcw size={14} />
          Try again
        </button>
      </section>
    </main>
  );
}
