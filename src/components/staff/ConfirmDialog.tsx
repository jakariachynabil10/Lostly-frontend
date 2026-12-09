"use client";

import { useEffect, useRef, useState } from "react";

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
  const dialogRef = useRef<HTMLElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const cancelRef = useRef(onCancel);
  const pendingRef = useRef(pending);
  cancelRef.current = onCancel;
  pendingRef.current = pending;

  useEffect(() => {
    if (open) {
      const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setReason("");
      reasonRef.current?.focus();
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !pendingRef.current) cancelRef.current();
        if (event.key !== "Tab" || !dialogRef.current) return;
        const elements = [...dialogRef.current.querySelectorAll<HTMLElement>('textarea, button:not([disabled])')];
        if (!elements.length) return;
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      };
      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("keydown", onKeyDown);
        previousFocus?.focus();
      };
    }
    return undefined;
  }, [open]);

  if (!open) return null;

  const validReason = reason.trim().length >= 10;

  return (
    <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        ref={dialogRef}
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="w-full max-w-lg rounded-[14px] border border-[#E6E9F0] bg-white p-6 shadow-2xl"
      >
        <h2 id="confirm-dialog-title" className="text-lg font-semibold text-slate-900">
          {title}
        </h2>
        <p id="confirm-dialog-description" className="mt-2 text-sm text-[#555E6B]">{description}</p>
        <label htmlFor="staff-action-reason" className="mt-5 block text-sm font-medium text-slate-800">
          Reason (at least 10 characters)
        </label>
        <textarea
          id="staff-action-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          minLength={10}
          rows={4}
          ref={reasonRef}
          className="mt-2 min-h-11 w-full rounded-lg border border-[#C9D0DC] p-3 text-sm text-[#202224] outline-none focus-visible:ring-2 focus-visible:ring-[#315FC4]"
        />
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="min-h-11 rounded-lg border border-[#D7DDE7] px-4 py-2 text-sm font-semibold text-[#384252] hover:bg-[#F5F6FA]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void onConfirm(reason.trim())}
            disabled={!validReason || pending}
            className="min-h-11 rounded-lg bg-[#315FC4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244B9F] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm
          </button>
        </div>
      </section>
    </div>
  );
}
