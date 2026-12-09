"use client";

import { useEffect, useState } from "react";
import {
  AdminSystemSettings,
  getAdminSettings,
  updateAdminSettings,
} from "../../lib/staff-api";
import { ConfirmDialog } from "./ConfirmDialog";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";

const settingFields: Array<{
  key: keyof AdminSystemSettings;
  label: string;
  description: string;
  min: number;
  max: number;
}> = [
  { key: "MIN_MATCH_SCORE_TO_STORE", label: "Minimum match score to store", description: "Lowest similarity score saved as a potential match.", min: 40, max: 90 },
  { key: "MATCH_NOTIFY_THRESHOLD", label: "Match notification threshold", description: "Minimum similarity score for match notifications.", min: 60, max: 95 },
  { key: "MAX_ACTIVE_CLAIMS_PER_USER", label: "Maximum active claims per user", description: "Maximum number of pending or under-review claims.", min: 1, max: 20 },
  { key: "SUSPICIOUS_CLAIM_BURST_24H_MEDIUM", label: "Claim burst medium risk (24h)", description: "Claims in 24 hours that trigger a medium-risk activity.", min: 2, max: 20 },
  { key: "SUSPICIOUS_CLAIM_BURST_24H_HIGH", label: "Claim burst high risk (24h)", description: "Claims in 24 hours that trigger a high-risk activity.", min: 3, max: 30 },
  { key: "SUSPICIOUS_REJECTIONS_7D_MEDIUM", label: "Rejected claims medium risk (7d)", description: "Rejected claims that trigger a medium-risk activity.", min: 2, max: 10 },
  { key: "SUSPICIOUS_REJECTIONS_7D_HIGH", label: "Rejected claims high risk (7d)", description: "Rejected claims that trigger a high-risk activity.", min: 3, max: 20 },
  { key: "SUSPICIOUS_FAILED_VERIFICATION_7D_MEDIUM", label: "Failed verification medium risk (7d)", description: "Failed verification attempts that trigger a medium-risk activity.", min: 2, max: 15 },
  { key: "SUSPICIOUS_FAILED_VERIFICATION_7D_HIGH", label: "Failed verification high risk (7d)", description: "Failed verification attempts that trigger a high-risk activity.", min: 3, max: 30 },
  { key: "SUSPICIOUS_NEW_ACCOUNT_HOURS", label: "New-account monitoring window (hours)", description: "Account age window used for new-account claim detection.", min: 1, max: 168 },
  { key: "SUSPICIOUS_NEW_ACCOUNT_CLAIMS", label: "New-account claim threshold", description: "Claims from a new account that trigger a medium-risk activity.", min: 1, max: 10 },
  { key: "SUSPICIOUS_MULTIPLE_CLAIMS_ON_ITEM", label: "Multiple claimants threshold", description: "Distinct claimants for one found report that trigger a low-risk activity.", min: 2, max: 20 },
  { key: "SUSPICIOUS_USER_REPORTED_30D", label: "User reports threshold (30d)", description: "Distinct reporters that trigger a medium-risk activity.", min: 2, max: 20 },
];

function toDraft(settings: AdminSystemSettings): Record<keyof AdminSystemSettings, string> {
  return Object.fromEntries(
    settingFields.map(({ key }) => [key, String(settings[key])]),
  ) as Record<keyof AdminSystemSettings, string>;
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSystemSettings | null>(null);
  const [draft, setDraft] = useState<Record<keyof AdminSystemSettings, string> | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminSettings()
      .then((result) => {
        if (!active) return;
        setSettings(result);
        setDraft(toDraft(result));
      })
      .catch(() => {
        if (active) setError("System settings could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retry]);

  const save = async (reason: string) => {
    if (!settings || !draft) return;
    const updated = { ...settings };
    for (const field of settingFields) {
      const value = Number(draft[field.key]);
      if (!Number.isInteger(value) || value < field.min || value > field.max) {
        setError(`${field.label} must be a whole number from ${field.min} to ${field.max}.`);
        setConfirming(false);
        return;
      }
      updated[field.key] = value;
    }
    if (updated.MATCH_NOTIFY_THRESHOLD < updated.MIN_MATCH_SCORE_TO_STORE) {
      setError("The notification threshold must be at least the match storage threshold.");
      setConfirming(false);
      return;
    }
    if (
      updated.SUSPICIOUS_CLAIM_BURST_24H_HIGH <
        updated.SUSPICIOUS_CLAIM_BURST_24H_MEDIUM ||
      updated.SUSPICIOUS_REJECTIONS_7D_HIGH <
        updated.SUSPICIOUS_REJECTIONS_7D_MEDIUM ||
      updated.SUSPICIOUS_FAILED_VERIFICATION_7D_HIGH <
        updated.SUSPICIOUS_FAILED_VERIFICATION_7D_MEDIUM
    ) {
      setError("Each high-risk threshold must be at least its medium-risk threshold.");
      setConfirming(false);
      return;
    }

    setPending(true);
    setError(null);
    try {
      const refreshed = await updateAdminSettings(updated, reason);
      setSettings(refreshed);
      setDraft(toDraft(refreshed));
      setConfirming(false);
    } catch {
      setError("The settings could not be saved. Check the values and try again.");
      setConfirming(false);
    } finally {
      setPending(false);
    }
  };

  if (loading) return <StaffSkeleton label="Loading system settings" />;
  if (!settings || !draft) {
    return <StaffErrorState message={error ?? "System settings could not be loaded."} onRetry={() => { setLoading(true); setRetry((value) => value + 1); }} />;
  }

  return (
    <main>
      <h2 className="text-2xl font-bold text-slate-900">System settings</h2>
      <p className="mt-1 text-sm text-slate-600">
        Configure matching, claim limits, and suspicious-activity thresholds. Trust score changes and matching weights are not editable here.
      </p>
      {error && <div className="mt-4"><StaffErrorState message={error} /></div>}
      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="divide-y divide-slate-100">
          {settingFields.map((field) => (
            <label
              key={field.key}
              className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_8rem] sm:items-center"
            >
              <span>
                <span className="block text-sm font-medium text-slate-900">{field.label}</span>
                <span className="mt-1 block text-xs text-slate-600">{field.description}</span>
                <span className="mt-1 block text-xs text-slate-500">
                  Allowed range: {field.min}-{field.max}
                </span>
              </span>
              <input
                type="number"
                min={field.min}
                max={field.max}
                step={1}
                value={draft[field.key]}
                onChange={(event) => {
                  setDraft((current) => current
                    ? { ...current, [field.key]: event.target.value }
                    : current);
                  setError(null);
                }}
                aria-label={field.label}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={pending}
        className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        Review and save
      </button>
      <ConfirmDialog
        open={confirming}
        title="Update system settings"
        description="This change applies platform-wide. Enter a reason for the audit log."
        pending={pending}
        onCancel={() => setConfirming(false)}
        onConfirm={save}
      />
    </main>
  );
}
