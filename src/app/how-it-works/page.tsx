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
    <article className="mx-auto w-full max-w-[1120px] px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="max-w-[18ch] text-4xl font-bold tracking-tight text-harbor sm:text-5xl">Four steps toward recovery</h1>
      <ol className="mt-10 grid gap-5 sm:grid-cols-2">
        {steps.map(([title, description], index) => (
          <li key={title} className="border-t-2 border-tide py-4">
            <span className="font-semibold tabular-nums text-tide">0{index + 1}</span>
            </span>
            <div>
              <h2 className="mt-2 text-xl font-semibold text-harbor">{title}</h2>
              <p className="prose-content mt-2 leading-7 text-secondary">{description}</p>
            </div>
          </li>
        ))}
      </ol>
      <section className="mt-8 max-w-3xl border-t border-hairline py-6">
        <h2 className="font-semibold text-harbor">Trust and safety</h2>
        <p className="prose-content mt-2 leading-7 text-secondary">
          Keep serial numbers, unique marks, and other proof private for verification. Meet in a safe public
          place, and remember that a similarity score is never proof that someone owns an item.
        </p>
      </section>
    </article>
  );
}
