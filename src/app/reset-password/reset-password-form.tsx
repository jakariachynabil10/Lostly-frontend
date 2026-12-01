"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resetPassword } from "../../lib/password-api";

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(password.length < 6 ? "Use at least 6 characters." : null);
    setConfirmError(password !== confirmPassword ? "Passwords do not match." : null);
    setError(null);
    if (!token || password.length < 6 || password !== confirmPassword) {
      if (!token) setError("This reset link is invalid or has expired.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(token, password);
      setComplete(true);
    } catch {
      setError("This reset link is invalid or has expired.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 px-4 py-16">
      <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Reset password</h1>
        {complete ? (
          <div role="status" className="mt-4 space-y-4 text-sm text-slate-600">
            <p>Your password has been updated.</p>
            <Link href="/login" className="font-medium text-indigo-700 underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label htmlFor="new-password" className="block text-sm font-medium text-slate-700">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setPasswordError(null);
                setError(null);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {passwordError && <p role="alert" className="text-sm text-rose-700">{passwordError}</p>}
            <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-700">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setConfirmError(null);
                setError(null);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {confirmError && <p role="alert" className="text-sm text-rose-700">{confirmError}</p>}
            {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? "Updating..." : "Reset password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
