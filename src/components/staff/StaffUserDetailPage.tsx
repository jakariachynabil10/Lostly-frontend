"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AccountStatus,
  StaffUserDetails,
  TrustStatus,
  UserRole,
} from "../../types";
import { useAuth } from "../../context/AuthContext";
import {
  getStaffUser,
  addStaffNote,
  setAdminUserRole,
  setAdminUserStatus,
  setAdminTrustStatus,
} from "../../lib/staff-api";
import { ConfirmDialog } from "./ConfirmDialog";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";

interface StaffUserDetailPageProps {
  userId: string;
  adminOnly?: boolean;
}

type AdminAction =
  | { kind: "account"; value: AccountStatus; label: string }
  | { kind: "role"; value: UserRole; label: string }
  | { kind: "trust"; value: TrustStatus; label: string };

export function StaffUserDetailPage({
  userId,
  adminOnly = false,
}: StaffUserDetailPageProps) {
  const { user: viewer } = useAuth();
  const [detail, setDetail] = useState<StaffUserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<AdminAction | null>(null);
  const [pending, setPending] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const [historyPage, setHistoryPage] = useState(1);
  const query = `page=${historyPage}&pageSize=25`;

  const load = useCallback(() => {
    let active = true;
    setError(null);
    setLoading(true);
    getStaffUser(userId, query)
      .then((data) => {
        if (active) setDetail(data);
      })
      .catch(() => {
        if (active) setError("User details could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, userId]);

  useEffect(() => load(), [load]);

  const confirmAction = async (reason: string) => {
    if (!action) return;
    setPending(true);
    setError(null);
    try {
      if (action.kind === "account") {
        await setAdminUserStatus(userId, action.value, reason);
      } else if (action.kind === "role") {
        await setAdminUserRole(userId, action.value, reason);
      } else {
        await setAdminTrustStatus(userId, action.value, reason);
      }
      setAction(null);
      load();
    } catch {
      setError("The staff action failed. Check permissions and try again.");
    } finally {
      setPending(false);
    }
  };

  const submitNote = async () => {
    if (noteBody.trim().length < 10) return;
    setPending(true);
    setError(null);
    try {
      await addStaffNote({ targetType: "USER", targetId: userId, body: noteBody.trim() });
      setNoteBody("");
      load();
    } catch {
      setError("The staff note could not be saved.");
    } finally {
      setPending(false);
    }
  };

  if (loading && !detail) return <StaffSkeleton label="Loading user details" />;
  if (error && !detail) return <StaffErrorState message={error} />;
  if (!detail) return null;

  const target = detail.user;
  const canEdit = adminOnly && viewer?.role === "ADMIN" && viewer.id !== target.id;
  const accountActions: AdminAction[] =
    target.accountStatus === "ACTIVE"
      ? [
          { kind: "account", value: "SUSPENDED", label: "Suspend" },
          { kind: "account", value: "BANNED", label: "Ban" },
        ]
      : [{ kind: "account", value: "ACTIVE", label: "Restore account" }];
  const roleActions = (["USER", "MODERATOR", "ADMIN"] as const)
    .filter((role) => role !== target.role)
    .map((role) => ({ kind: "role" as const, value: role, label: `Set role: ${role}` }));
  const trustActions = (["GOOD", "POTENTIAL_FRAUD", "FRAUD"] as const)
    .filter((status) => status !== target.trustStatus)
    .map((status) => ({
      kind: "trust" as const,
      value: status,
      label: `Set trust status: ${status.replaceAll("_", " ")}`,
    }));

  return (
    <main>
      <Link href={adminOnly ? "/admin/users" : "/moderator/users"} className="text-sm text-indigo-700 hover:underline">
        Back to users
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{target.name}</h2>
          <p className="mt-1 text-sm text-slate-600">{target.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={target.accountStatus} />
          <StatusBadge status={target.trustStatus} />
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
            {target.role}
          </span>
        </div>
      </div>
      <section className="mt-5 grid gap-3 sm:grid-cols-3">
        <Metric label="Trust score" value={target.trustScore} />
        <Metric label="Reports" value={target.reportCount} />
        <Metric label="Claims" value={target.claimCount} />
      </section>
      {canEdit && (
        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">Admin actions</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...accountActions, ...roleActions, ...trustActions].map((item) => (
              <button
                key={`${item.kind}-${item.value}`}
                type="button"
                onClick={() => setAction(item)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>
      )}
      {!adminOnly && (
        <Link
          href={`/moderator/suspicious-activities?userId=${encodeURIComponent(target.id)}`}
          className="mt-4 inline-block text-sm font-medium text-indigo-700 underline"
        >
          View this user&apos;s suspicious activities
        </Link>
      )}
      {error && <div className="mt-4"><StaffErrorState message={error} /></div>}
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">Trust history</h3>
        {detail.trustHistory.items.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">No trust history.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {detail.trustHistory.items.map((entry) => (
              <li key={entry.id} className="py-3 text-sm">
                <p className="font-medium text-slate-800">
                  {entry.previousStatus} ({entry.previousScore}) to {entry.newStatus} ({entry.newScore})
                </p>
                <p className="mt-1 text-slate-600">{entry.reason}</p>
                <time className="mt-1 block text-xs text-slate-500">
                  {new Date(entry.createdAt).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex items-center justify-between text-sm">
          <span>Page {detail.trustHistory.page} of {detail.trustHistory.totalPages}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={historyPage <= 1}
              onClick={() => setHistoryPage((current) => current - 1)}
              className="rounded border px-3 py-1 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={historyPage >= detail.trustHistory.totalPages}
              onClick={() => setHistoryPage((current) => current + 1)}
              className="rounded border px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </section>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">Active suspicious activities</h3>
        {detail.activeActivities.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">No active activities.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {detail.activeActivities.map((activity) => (
              <li key={activity.id} className="rounded-lg bg-slate-50 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{activity.type.replaceAll("_", " ")}</span>
                  <StatusBadge status={activity.riskLevel} />
                  <StatusBadge status={activity.status} />
                </div>
                <p className="mt-1 text-sm text-slate-600">{activity.description}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">Recent audit entries</h3>
        <ul className="mt-3 space-y-3">
          {detail.recentAuditEntries.map((entry) => (
            <li key={entry.id} className="border-t border-slate-100 pt-3 text-sm">
              <p className="font-medium">{entry.action} · {entry.actor?.name ?? "System"}</p>
              <p className="text-slate-600">{entry.description}</p>
              <pre className="mt-2 overflow-auto rounded bg-slate-50 p-2 text-xs">
                {JSON.stringify(entry.metadata, null, 2)}
              </pre>
            </li>
          ))}
          {detail.recentAuditEntries.length === 0 && (
            <li className="text-sm text-slate-600">No recent audit entries.</li>
          )}
        </ul>
      </section>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">Staff notes</h3>
        <label htmlFor="staff-note-body" className="mt-3 block text-sm font-medium text-slate-700">
          Add an internal note (minimum 10 characters)
        </label>
        <textarea
          id="staff-note-body"
          value={noteBody}
          onChange={(event) => setNoteBody(event.target.value)}
          minLength={10}
          maxLength={2000}
          rows={3}
          className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm"
        />
        <button
          type="button"
          disabled={pending || noteBody.trim().length < 10}
          onClick={() => void submitNote()}
          className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Add note
        </button>
        <ul className="mt-3 space-y-3">
          {detail.staffNotes.map((note) => (
            <li key={note.id} className="border-t border-slate-100 pt-3 text-sm">
              <p>{note.body}</p>
              <p className="mt-1 text-xs text-slate-500">
                {note.author.name} · {new Date(note.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
          {detail.staffNotes.length === 0 && (
            <li className="text-sm text-slate-600">No staff notes.</li>
          )}
        </ul>
      </section>
      <ConfirmDialog
        open={action !== null}
        title={action?.label ?? "Confirm staff action"}
        description="This administrative change will be audited and the user will be notified."
        pending={pending}
        onCancel={() => setAction(null)}
        onConfirm={confirmAction}
      />
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </article>
  );
}
