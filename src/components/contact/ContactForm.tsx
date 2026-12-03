"use client";

import { FormEvent, useState } from "react";
import { api } from "../../lib/api";

type ContactFields = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
};

const initialFields: ContactFields = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

export function ContactForm() {
  const [fields, setFields] = useState(initialFields);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const updateField = (field: keyof ContactFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("sending");
    try {
      await api.post("/contact", fields);
      setFields(initialFields);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Name
          <input required minLength={2} maxLength={80} value={fields.name} onChange={(event) => updateField("name", event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Email
          <input required type="email" maxLength={254} value={fields.email} onChange={(event) => updateField("email", event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        Subject
        <input required minLength={3} maxLength={120} value={fields.subject} onChange={(event) => updateField("subject", event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Message
        <textarea required minLength={10} maxLength={3000} rows={6} value={fields.message} onChange={(event) => updateField("message", event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label>
          Leave this field blank
          <input tabIndex={-1} autoComplete="off" name="website" value={fields.website} onChange={(event) => updateField("website", event.target.value)} />
        </label>
      </div>
      {status === "sent" && <p role="status" className="text-sm text-emerald-700">Your message has been received.</p>}
      {status === "error" && <p role="alert" className="text-sm text-rose-700">We could not deliver your message. Please try again later.</p>}
      <button disabled={status === "sending"} className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
