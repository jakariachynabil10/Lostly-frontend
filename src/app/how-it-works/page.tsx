import type { Metadata } from "next";
import { ClipboardList, GitCompareArrows, MessageSquareText, PackageCheck } from "lucide-react";
import { PageContainer } from "../../components/layout/PageContainer";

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
    <PageContainer as="article" className="py-12 sm:py-16">
      <h1 className="max-w-[18ch] text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Four steps toward recovery</h1>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2">
        {steps.map(([title, description], index) => {
          const StepIcon = [ClipboardList, GitCompareArrows, MessageSquareText, PackageCheck][index];
          return (
          <li key={title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center gap-1 rounded-lg bg-indigo-50 font-semibold tabular-nums text-indigo-700"><span>0{index + 1}</span><StepIcon aria-hidden="true" className="h-4 w-4" /></div>
            <div>
              <h2 className="mt-3 text-xl font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 max-w-[68ch] leading-7 text-slate-600">{description}</p>
            </div>
          </li>
          );
        })}
      </ol>
      <section className="mt-8 max-w-3xl rounded-xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
        <h2 className="font-semibold text-slate-900">Trust and safety</h2>
        <p className="mt-2 leading-7 text-slate-700">
          Keep serial numbers, unique marks, and other proof private for verification. Meet in a safe public
          place, and remember that a similarity score is never proof that someone owns an item.
        </p>
      </section>
    </PageContainer>
  );
}
