"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  addStaffNote,
  getStaffActivity,
  getTrustHistory,
  listActivityNotes,
  resolveEscalatedActivity,
  reviewStaffActivity,
  SuspiciousActivityItem,
} from "../../lib/staff-api";
import { StaffUserDetails } from "../../types";
import { ConfirmDialog } from "./ConfirmDialog";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";

interface StaffActivityDetailPageProps {
  activityId: string;
  adminOnly?: boolean;
}

type ActivityAction =
  | { kind: "staff"; action: "start_review" | "clear" | "escalate" | "dismiss" }
  | { kind: "admin"; action: "CONFIRM_FRAUD" | "CLEAR" };

export function StaffActivityDetailPage({
  activityId,
  adminOnly = false,
}: StaffActivityDetailPageProps) {
  const { role } = useAuth();
  const [activity, setActivity] = useState<SuspiciousActivityItem | null>(null);
  const [history, setHistory] = useState<StaffUserDetails["trustHistory"] | null>(null);
  const [notes, setNotes] = useState<StaffUserDetails["staffNotes"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<ActivityAction | null>(null);
  const [busy, setBusy] = useState(false);
  const [noteBody, setNoteBody] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getStaffActivity(activityId);
      const [trustHistory, activityNotes] = await Promise.all([
        getTrustHistory(current.userId),
        listActivityNotes(current.id),
      ]);
      setActivity(current);
      setHistory({
        items: trustHistory.items,
        total: trustHistory.total,
        page: trustHistory.page,
        pageSize: trustHistory.limit,
        totalPages: trustHistory.totalPages,
      });
      setNotes(activityNotes.items);
    } catch {
      setError("Activity details could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [activityId]);

  useEffect(() => {
    void load();
  }, [load]);

  const performAction = async (reason: string) => {
    if (!pendingAction) return;
    setBusy(true);
    setError(null);
    try {
      if (pendingAction.kind === "staff") {
        await reviewStaffActivity(activityId, pendingAction.action, reason);
      } else {
        await resolveEscalatedActivity(activityId, pendingAction.action, reason);
      }
      setPendingAction(null);
      await load();
    } catch {
      setError("The review action failed. Refresh and verify the activity state.");
    } finally {
      setBusy(false);
    }
  };

  const saveNote = async () => {
    if (!activity || noteBody.trim().length < 10) return;
    setBusy(true);
    setError(null);
    try {
      await addStaffNote({
        targetType: "ACTIVITY",
        targetId: activity.id,
        body: noteBody.trim(),
      });
      setNoteBody("");
      await load();
    } catch {
      setError("The internal note could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  if (loading && !activity) return <StaffSkeleton label="Loading activity" />;
  if (error && !activity) return <StaffErrorState message={error} />;
  if (!activity) return null;

  const terminal = ["CLEARED", "CONFIRMED", "DISMISSED"].includes(activity.status);
  const staffActions: ActivityAction[] = activity.status === "OPEN"
    ? [{ kind: "staff", action: "start_review" }]
    : activity.status === "UNDER_REVIEW"
      ? [
          { kind: "staff", action: "clear" },
          { kind: "staff", action: "escalate" },
          { kind: "staff", action: "dismiss" },
        ]
      : [];
  const adminActions: ActivityAction[] =
    activity.status === "ESCALATED" && role === "ADMIN"
      ? [
          { kind: "admin", action: "CONFIRM_FRAUD" },
          { kind: "admin", action: "CLEAR" },
        ]
      : [];
  const actions =
    terminal || (activity.status === "ESCALATED" && role !== "ADMIN")
      ? []
      : [...staffActions, ...adminActions];
  const backPath = adminOnly ? "/admin/suspicious-activities" : "/moderator/suspicious-activities";

  return (
    <main>
      <Link href={backPath} className="text-sm text-indigo-700 hover:underline">
        Back to suspicious activities
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold text-slate-900">
          {activity.type.replaceAll("_", " ")}
        </h2>
        <StatusBadge status={activity.riskLevel} />
        <StatusBadge status={activity.status} />
      </div>
      <p className="mt-2 text-sm text-slate-700">{activity.description}</p>
      <p className="mt-1 text-xs text-slate-500">User ID: {activity.userId}</p>
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">Evidence</h3>
        <pre className="mt-3 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-3 text-xs text-slate-700">
          {JSON.stringify(activity.evidence, null, 2)}
        </pre>
      </section>
      {error && <div className="mt-4"><StaffErrorState message={error} /></div>}
      {actions.length > 0 && (
        <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">Review actions</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {actions.map((item) => {
              const label = item.action.replaceAll("_", " ");
              return (
                <button
                  type="button"
                  key={`${item.kind}-${item.action}`}
                  onClick={() => setPendingAction(item)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>
      )}
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">User trust history</h3>
        {history?.items.length ? (
          <ul className="mt-3 divide-y divide-slate-100">
            {history.items.map((entry) => (
              <li key={entry.id} className="py-3 text-sm">
                <p className="font-medium">
                  {entry.previousStatus} ({entry.previousScore}) to {entry.newStatus} ({entry.newScore})
                </p>
                <p className="mt-1 text-slate-600">{entry.reason}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-600">No trust history.</p>
        )}
      </section>
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold text-slate-900">Internal notes</h3>
        <label htmlFor="activity-note" className="mt-3 block text-sm font-medium">
          Add note (minimum 10 characters)
        </label>
        <textarea
          id="activity-note"
          value={noteBody}
          onChange={(event) => setNoteBody(event.target.value)}
          maxLength={2000}
          rows={3}
          className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm"
        />
        <button
          type="button"
          disabled={busy || noteBody.trim().length < 10}
          onClick={() => void saveNote()}
          className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Add note
        </button>
        <ul className="mt-4 space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="border-t border-slate-100 pt-3 text-sm">
              <p>{note.body}</p>
              <p className="mt-1 text-xs text-slate-500">{note.author.name} · {new Date(note.createdAt).toLocaleString()}</p>
            </li>
          ))}
          {notes.length === 0 && <li className="text-sm text-slate-600">No notes yet.</li>}
        </ul>
      </section>
      <ConfirmDialog
        open={pendingAction !== null}
        title={pendingAction?.action.replaceAll("_", " ") ?? "Review activity"}
        description="This review decision will be audited. The affected user receives only a neutral notification."
        pending={busy}
        onCancel={() => setPendingAction(null)}
        onConfirm={performAction}
      />
    </main>
  );
}
