"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page rendering failed", error.digest || "unknown");
  }, [error]);

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Something went wrong</h1>
      <p className="mt-3 text-slate-600">Please try again, or return to the Lostly home page.</p>
      <div className="mt-6 flex gap-3">
        <button onClick={reset} className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Try again</button>
        <Link href="/" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700">Home</Link>
      </div>
    </section>
  );
}
