import type { Metadata } from "next";
import { Public_Sans, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { AppProviders } from "../components/providers/AppProviders";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";

const publicSans = Public_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-public-sans", display: "swap" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-schibsted", display: "swap" });

export const metadata: Metadata = {
  title: "Lostly — AI-Powered Lost & Found Matching Platform",
  description:
    "Reuniting people with lost possessions through algorithmic similarity matching, verified reports, and real-time alerts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${publicSans.variable} ${schibsted.variable} min-h-screen flex flex-col`}>
        <AppProviders>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}

