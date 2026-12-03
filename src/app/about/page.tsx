import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Lostly",
  description:
    "Learn how Lostly helps people reconnect with lost belongings through community reports and careful verification.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">About Lostly</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">A clearer path from lost to found</h1>
      <p className="mt-6 text-lg leading-8 text-slate-600">
        Lostly brings people who have lost belongings together with people who have found them. Reports and
        matching suggestions help start a conversation while keeping sensitive identifying details private.
      </p>
      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900">People make the decision</h2>
        <p className="mt-3 leading-7 text-slate-600">
          Similarity scores are only suggestions based on report details. A score is never proof of ownership.
          Claim verification and direct review are important before an item is returned.
        </p>
      </section>
    </article>
  );
}
