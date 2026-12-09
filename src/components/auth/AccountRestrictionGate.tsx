"use client";

import React, { useState } from "react";
import { AlertTriangle, LogOut, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function AccountRestrictionGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { accountRestricted, logout, trustStatus } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (accountRestricted) {
    const handleLogout = async () => {
      setIsLoggingOut(true);
      try {
        await logout();
      } finally {
        setIsLoggingOut(false);
      }
    };

    return (
      <main
        role="alert"
        aria-labelledby="account-restricted-title"
        className="flex min-h-screen w-full items-center justify-center bg-mist px-4 py-12"
      >
        <section className="w-full max-w-lg space-y-5 rounded-xl border border-hairline bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
            <div className="space-y-2">
              <h1
                id="account-restricted-title"
                className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
              >
                Account restricted
              </h1>
              <p className="text-sm leading-6 text-slate-700">
                Your account is currently unavailable. Please contact support if
                you need help. Sign out to return to the login page.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-harbor px-4 py-2.5 text-sm font-semibold text-white focus-visible:ring-2 focus-visible:ring-tide focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            {isLoggingOut ? "Signing out..." : "Log out"}
          </button>
        </section>
      </main>
    );
  }

  return (
    <>
      {trustStatus === "FRAUD" && (
        <div
          role="alert"
          aria-label="Account restriction notice"
          className="flex w-full items-start gap-3 border-b border-slate-300 bg-slate-100 px-4 py-3 text-slate-900 sm:px-6"
        >
          <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm leading-6">
            Your account is currently restricted. You cannot request claims,
            submit verification answers, or create reports while this
            restriction is in place.
          </p>
        </div>
      )}
      {children}
    </>
  );
}
