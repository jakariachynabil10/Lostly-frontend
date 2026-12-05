import type { Metadata } from "next";
import { ContactForm } from "../../components/contact/ContactForm";
import { PageContainer } from "../../components/layout/PageContainer";

export const metadata: Metadata = {
  title: "Contact Lostly",
  description: "Contact the Lostly team with a question or feedback.",
};

export default function ContactPage() {
  return (
    <PageContainer as="section" className="py-12 sm:py-16">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">How can we help?</h1>
      <p className="mt-4 max-w-[68ch] leading-7 text-slate-600">Send the Lostly team a message using the form below.</p>
      <div className="mt-8 max-w-2xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><ContactForm /></div>
    </PageContainer>
  );
}
