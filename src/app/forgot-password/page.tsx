"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { requestPasswordReset } from "../../lib/password-api";
import { usePageTitle } from "../../lib/use-page-title";

export default function ForgotPasswordPage() {
  usePageTitle("Forgot Password | Lostly");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await requestPasswordReset(email.trim());
      setSubmitted(true);
    } catch {
      setError("We could not submit your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 px-4 py-12">
      <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Forgot password?</h1>
        {submitted ? (
          <div role="status" className="mt-4 space-y-4 text-sm text-slate-600">
            <p>
              If an account exists for that email, a password reset link has
              been sent.
            </p>
            <Link href="/login" className="font-medium text-indigo-700 underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-sm text-slate-600">
              Enter your email address and we&apos;ll send reset instructions if
              an account exists.
            </p>
            <label htmlFor="forgot-email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              required
              aria-describedby={error ? "forgot-email-error" : undefined}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            {error && <p id="forgot-email-error" role="alert" aria-live="polite" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? "Sending..." : "Send reset link"}
            </button>
            <Link href="/login" className="block text-center text-sm text-indigo-700 underline">
              Back to login
            </Link>
          </form>
        )}
      </section>
    </main>
  );
}
