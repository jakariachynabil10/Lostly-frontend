"use client";

import React, { useState } from "react";
import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Flag, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  flagClaim,
  getFriendlyTrustActionError,
  reportUser,
} from "../../lib/trust-api";
import { usePublicTrustBadge } from "../../lib/trust-api";
import { TrustStatusBadge } from "./TrustStatusBadge";

interface TrustSafetyClaimActionsProps {
  claimId: string;
  otherUserId: string;
}

export function TrustSafetyClaimActions({
  claimId,
  otherUserId,
}: TrustSafetyClaimActionsProps) {
  const { role, trustStatus } = useAuth();
  const queryClient = useQueryClient();
  const [reportOpen, setReportOpen] = useState(false);
  const [flagOpen, setFlagOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [flagReason, setFlagReason] = useState("");
  const [reportError, setReportError] = useState<string | null>(null);
  const [flagError, setFlagError] = useState<string | null>(null);
  const [flagSuccess, setFlagSuccess] = useState(false);
  const isRestricted = trustStatus === "FRAUD";
  const publicBadgeQuery = usePublicTrustBadge(
    otherUserId,
    role === "USER",
  );
  const isPublicBadgeForbidden =
    axios.isAxiosError(publicBadgeQuery.error) &&
    publicBadgeQuery.error.response?.status === 403;

  const reportMutation = useMutation({
    mutationFn: (input: { reason: string; details: string }) =>
      reportUser(otherUserId, { claimId, ...input }),
    onSuccess: () => {
      setReportOpen(false);
      setReportReason("");
      setReportDetails("");
      setReportError(null);
    },
    onError: (error) =>
      setReportError(getFriendlyTrustActionError(error, "report")),
  });

  const flagMutation = useMutation({
    mutationFn: (reason: string) => flagClaim(claimId, reason),
    onSuccess: async () => {
      setFlagOpen(false);
      setFlagReason("");
      setFlagError(null);
      setFlagSuccess(true);
      await queryClient.invalidateQueries({ queryKey: ["claims", claimId] });
    },
    onError: (error) =>
      setFlagError(getFriendlyTrustActionError(error, "flag")),
  });

  return (
    <section
      aria-labelledby="claim-trust-safety-title"
      className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="claim-trust-safety-title"
          className="text-base font-bold text-slate-900"
        >
          Trust and safety
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Share concerns privately with the Lostly team.
        </p>
      </div>

      {role === "USER" && (
        <TrustStatusBadge
          mode="public"
          badge={publicBadgeQuery.data?.badge}
          isLoading={publicBadgeQuery.isLoading}
          isError={publicBadgeQuery.isError}
          isUnavailable={isPublicBadgeForbidden}
        />
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            setReportError(null);
            setReportOpen(true);
          }}
          disabled={isRestricted || reportMutation.isPending}
          aria-describedby={isRestricted ? "report-restricted-help" : undefined}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShieldAlert aria-hidden="true" className="h-4 w-4" />
          Report a concern
        </button>
        <button
          type="button"
          onClick={() => {
            setFlagError(null);
            setFlagSuccess(false);
            setFlagOpen(true);
          }}
          disabled={flagMutation.isPending}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Flag aria-hidden="true" className="h-4 w-4" />
          Flag claim
        </button>
      </div>

      {isRestricted && (
        <p id="report-restricted-help" className="text-sm text-slate-700">
          Your account cannot submit a concern at this time.
        </p>
      )}
      {flagSuccess && (
        <p role="status" className="text-sm text-slate-700">
          Thank you. This claim was flagged for review.
        </p>
      )}

      {reportOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-concern-title"
            aria-describedby="report-concern-description"
            className="max-h-[90vh] w-full max-w-lg space-y-5 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="space-y-2">
              <h3 id="report-concern-title" className="text-lg font-bold text-slate-900">
                Report a concern
              </h3>
              <p id="report-concern-description" className="text-sm leading-6 text-slate-600">
                Your report is private. The other participant will not see the details you submit.
              </p>
            </div>
            <label htmlFor="concern-reason" className="block space-y-1.5">
              <span className="text-sm font-semibold text-slate-800">Reason</span>
              <input
                id="concern-reason"
                value={reportReason}
                onChange={(event) => setReportReason(event.target.value)}
                minLength={3}
                maxLength={500}
                required
                disabled={reportMutation.isPending}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:bg-slate-100"
              />
              <span className="block text-right text-xs text-slate-500">
                {reportReason.length}/500
              </span>
            </label>
            <label htmlFor="concern-details" className="block space-y-1.5">
              <span className="text-sm font-semibold text-slate-800">Details</span>
              <textarea
                id="concern-details"
                value={reportDetails}
                onChange={(event) => setReportDetails(event.target.value)}
                minLength={1}
                maxLength={2000}
                rows={5}
                required
                disabled={reportMutation.isPending}
                className="w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:bg-slate-100"
              />
              <span className="block text-right text-xs text-slate-500">
                {reportDetails.length}/2000
              </span>
            </label>
            {reportError && (
              <p role="alert" className="rounded-xl border border-slate-300 p-3 text-sm text-slate-800">
                {reportError}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                disabled={reportMutation.isPending}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  reportMutation.mutate({
                    reason: reportReason.trim(),
                    details: reportDetails.trim(),
                  })
                }
                disabled={
                  reportMutation.isPending ||
                  reportReason.trim().length < 3 ||
                  reportReason.trim().length > 500 ||
                  reportDetails.trim().length < 1 ||
                  reportDetails.trim().length > 2000
                }
                className="rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {reportMutation.isPending ? "Sending..." : "Confirm report"}
              </button>
            </div>
          </section>
        </div>
      )}

      {flagOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="flag-claim-title"
            className="w-full max-w-lg space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="space-y-2">
              <h3 id="flag-claim-title" className="text-lg font-bold text-slate-900">
                Flag this claim?
              </h3>
              <p className="text-sm leading-6 text-slate-600">
                This sends a private notice to the Lostly team. The claim itself will remain open.
              </p>
            </div>
            <label htmlFor="flag-claim-reason" className="block space-y-1.5">
              <span className="text-sm font-semibold text-slate-800">Reason</span>
              <textarea
                id="flag-claim-reason"
                value={flagReason}
                onChange={(event) => setFlagReason(event.target.value)}
                minLength={3}
                maxLength={1000}
                rows={4}
                required
                disabled={flagMutation.isPending}
                className="w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:bg-slate-100"
              />
              <span className="block text-right text-xs text-slate-500">
                {flagReason.length}/1000
              </span>
            </label>
            {flagError && (
              <p role="alert" className="rounded-xl border border-slate-300 p-3 text-sm text-slate-800">
                {flagError}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setFlagOpen(false)}
                disabled={flagMutation.isPending}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => flagMutation.mutate(flagReason.trim())}
                disabled={
                  flagMutation.isPending ||
                  flagReason.trim().length < 3 ||
                  flagReason.trim().length > 1000
                }
                className="rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {flagMutation.isPending ? "Sending..." : "Confirm flag"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
