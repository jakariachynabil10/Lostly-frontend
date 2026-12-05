import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/ui/Accordion";
import { PageContainer } from "../../components/layout/PageContainer";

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
    <PageContainer as="article" className="max-w-4xl py-12 sm:py-16">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">Frequently asked questions</h1>
      <p className="mt-3 max-w-[68ch] leading-7 text-slate-600">Answers about claims, private verification, and possible matches.</p>
      <Accordion type="single" collapsible className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
        {questions.map(([question, answer], index) => <AccordionItem key={question} value={`faq-${index}`} className="border-0"><AccordionTrigger>{question}</AccordionTrigger><AccordionContent className="max-w-[68ch] pb-5 leading-7">{answer}</AccordionContent></AccordionItem>)}
      </Accordion>
    </PageContainer>
  );
}
