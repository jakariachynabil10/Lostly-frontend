import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How Lostly Works",
  description:
    "See how Lostly reports, matching suggestions, verification, and safe recovery work together.",
};

const steps = [
  ["Report", "Post a lost or found item with useful details such as category, color, date, and general location."],
  ["Match", "Lostly compares reports and suggests possible matches. Suggestions help people find one another; they do not prove ownership."],
  ["Verify", "A claimant answers private questions from the finder about details that are not public in the report."],
  ["Recover", "When the finder is satisfied, arrange a safe handoff and confirm the item has been returned."],
];

export default function HowItWorksPage() {
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">How it works</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">Four steps toward recovery</h1>
      <ol className="mt-10 space-y-5">
        {steps.map(([title, description], index) => (
          <li key={title} className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-700">
              {index + 1}
            </span>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 leading-7 text-slate-600">{description}</p>
            </div>
          </li>
        ))}
      </ol>
      <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h2 className="font-semibold text-amber-950">Trust and safety</h2>
        <p className="mt-2 leading-7 text-amber-900">
          Keep serial numbers, unique marks, and other proof private for verification. Meet in a safe public
          place, and remember that a similarity score is never proof that someone owns an item.
        </p>
      </section>
    </article>
  );
}
