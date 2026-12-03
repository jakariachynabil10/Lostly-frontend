import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lostly FAQ",
  description: "Answers about Lostly claims, verification questions, privacy, and matching scores.",
};

const questions = [
  ["How do I claim a found item?", "Open a matching report and submit a claim. The finder may ask private verification questions before deciding whether to approve it."],
  ["What should I put in verification answers?", "Describe specific details only the owner is likely to know. Keep answers accurate and do not post private proof in a public report."],
  ["Does a high similarity score prove ownership?", "No. A similarity score only indicates how closely two reports appear to match. It is never proof of ownership and does not replace verification."],
  ["Who can see my information?", "Public reports show only the information needed to identify an item. Account details and verification answers are not part of public report listings."],
  ["How can I protect my privacy during recovery?", "Avoid sharing passwords, financial details, or full identity documents. Arrange a safe handoff and share only relevant item details."],
];

export default function FaqPage() {
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Help center</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">Frequently asked questions</h1>
      <dl className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6">
        {questions.map(([question, answer]) => (
          <div key={question} className="py-6">
            <dt className="font-semibold text-slate-900">{question}</dt>
            <dd className="mt-2 leading-7 text-slate-600">{answer}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
