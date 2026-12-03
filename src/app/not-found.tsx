import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">404</p>
      <h1 className="mt-3 text-3xl font-bold text-slate-900">This page could not be found</h1>
      <p className="mt-3 text-slate-600">The page may have moved or the address may be incorrect.</p>
      <Link href="/" className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Return home</Link>
    </section>
  );
}
