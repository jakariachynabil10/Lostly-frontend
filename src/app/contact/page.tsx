import type { Metadata } from "next";
import { ContactForm } from "../../components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Lostly",
  description: "Contact the Lostly team with a question or feedback.",
};

export default function ContactPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Contact</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">How can we help?</h1>
      <p className="mt-4 leading-7 text-slate-600">Send the Lostly team a message using the form below.</p>
      <ContactForm />
    </section>
  );
}
