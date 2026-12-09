"use client";

import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  ShieldX,
} from "lucide-react";
import { TrustOwnerStatus, TrustStatus } from "../../types";

interface TrustStatusBadgeProps {
  mode: "owner";
  status?: TrustOwnerStatus;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

interface PublicTrustBadgeProps {
  mode: "public";
  badge?: string;
  isLoading?: boolean;
  isError?: boolean;
  isUnavailable?: boolean;
}

type Props = TrustStatusBadgeProps | PublicTrustBadgeProps;

const ownerMessages: Record<TrustStatus, string> = {
  GOOD: "This account currently has no significant trust or safety issues.",
  POTENTIAL_FRAUD: "This account has been flagged for additional review.",
  FRAUD: "This account has been restricted by platform administration.",
};

const publicMessages = new Set([
  "In good standing",
  "Account under review",
  "Account restricted",
]);

function OwnerStatus({ status, isLoading, isError, onRetry }: TrustStatusBadgeProps) {
  if (isLoading) {
    return (
      <div role="status" aria-label="Loading trust status" className="rounded-xl border border-slate-200 p-4">
        <p className="text-sm text-slate-600">Loading trust status...</p>
      </div>
    );
  }

  if (isError || !status) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-300 p-4" role="status" aria-label="Trust status is unavailable">
        <span className="flex items-center gap-2 text-sm text-slate-700">
          <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0" />
          Trust status is temporarily unavailable.
        </span>
        {onRetry && (
            <button
            type="button"
            onClick={onRetry}
            className="min-h-11 rounded-lg border border-hairline px-3 py-1.5 text-sm font-semibold text-harbor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tide"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  const message = status.message || ownerMessages[status.status];
  const Icon =
    status.status === "GOOD"
      ? CheckCircle2
      : status.status === "POTENTIAL_FRAUD"
        ? ShieldAlert
        : ShieldX;

  return (
    <div
      role="status"
      aria-label={message}
      className="flex items-start gap-3 rounded-xl border border-slate-300 bg-white p-4 text-slate-800"
    >
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
      <p className="text-sm leading-6">{message}</p>
    </div>
  );
}

function PublicStatus({
  badge,
  isLoading,
  isError,
  isUnavailable,
}: PublicTrustBadgeProps) {
  if (isUnavailable) return null;

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading public account status" className="rounded-xl border border-slate-200 p-3">
        <p className="text-sm text-slate-600">Loading account status...</p>
      </div>
    );
  }

  if (isError || !badge || !publicMessages.has(badge)) {
    return (
      <div role="status" aria-label="Public account status is unavailable" className="flex items-start gap-2 rounded-xl border border-slate-300 p-3 text-sm text-slate-700">
        <HelpCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>Account status is temporarily unavailable.</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={badge}
      className="flex items-start gap-2 rounded-xl border border-slate-300 bg-white p-3 text-slate-800"
    >
      <ShieldAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{badge}</span>
        <span className="mt-1 block text-xs text-slate-600">
          This is a general account status. No private review information is shown.
        </span>
      </span>
    </div>
  );
}

export function TrustStatusBadge(props: Props) {
  return props.mode === "owner" ? (
    <OwnerStatus {...props} />
  ) : (
    <PublicStatus {...props} />
  );
}
