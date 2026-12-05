"use client";

import { useEffect, useState } from "react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  title,
  description,
  pending = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (open) setReason("");
  }, [open]);

  if (!open) return null;

  const validReason = reason.trim().length >= 10;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-lg rounded-xl border border-hairline bg-white p-6 shadow-xl"
      >
        <h2 id="confirm-dialog-title" className="text-lg font-semibold text-slate-900">
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <label htmlFor="staff-action-reason" className="mt-5 block text-sm font-medium text-slate-800">
          Reason (at least 10 characters)
        </label>
        <textarea
          id="staff-action-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          minLength={10}
          rows={4}
          className="mt-2 w-full rounded-lg border border-hairline p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-tide"
        />
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="min-h-11 rounded-lg border border-hairline px-4 py-2 text-sm font-medium text-harbor"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void onConfirm(reason.trim())}
            disabled={!validReason || pending}
            className="min-h-11 rounded-lg bg-tide px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm
          </button>
        </div>
      </section>
    </div>
  );
}
