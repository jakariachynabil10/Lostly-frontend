import type { Metadata } from "next";
import { ContactForm } from "../../components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Lostly",
  description: "Contact the Lostly team with a question or feedback.",
};

export default function ContactPage() {
  return (
    <section className="mx-auto w-full max-w-[1120px] px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tight text-harbor sm:text-5xl">How can we help?</h1>
      <p className="prose-content mt-4 leading-7 text-secondary">Send the Lostly team a message using the form below.</p>
      <ContactForm />
    </section>
  );
}
