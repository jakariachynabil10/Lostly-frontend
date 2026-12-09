"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, LayoutDashboard, LogOut, Menu, PackageCheck, SearchX, Settings, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { NotificationBell } from "./NotificationBell";
import { Avatar } from "../ui/Avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/DropdownMenu";

export const Navbar: React.FC = () => {
  const { user, role, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  if (pathname?.startsWith("/dashboard")) return null;

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    router.push("/");
  };

  const navLinks = [
    { name: "Explore", href: "/" },
    { name: "About", href: "/about" },
    { name: "How it works", href: "/how-it-works" },
    { name: "Lost items", href: "/lost-items" },
    { name: "Found items", href: "/found-items" },
    { name: "FAQ", href: "/faq" },
    { name: "Contact", href: "/contact" },
    ...(user ? [{ name: "Dashboard", href: "/dashboard" }, { name: "My matches", href: "/my-matches" }, { name: "My claims", href: "/my-claims" }, { name: "My profile", href: "/profile" }, { name: "Settings", href: "/settings" }] : []),
    ...(role === "ADMIN" ? [{ name: "Admin panel", href: "/admin" }] : role === "MODERATOR" ? [{ name: "Moderator panel", href: "/moderator" }] : []),
  ];
  const primaryLinks = navLinks.filter((link) => ["/", "/lost-items", "/found-items", "/how-it-works", "/about"].includes(link.href));

  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg" aria-label="Lostly home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition-colors group-hover:bg-indigo-700"><Compass aria-hidden="true" className="h-5 w-5" /></span>
          <span className="text-xl font-bold tracking-tight text-slate-900">Lostly</span>
        </Link>

        <div className="hidden items-center gap-1 xl:flex">
          {primaryLinks.map((link) => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={`inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium transition-colors ${pathname === link.href ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>{link.name}</Link>)}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user && <NotificationBell />}
          <Link href="/report/lost" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"><SearchX aria-hidden="true" className="h-4 w-4" />Report lost</Link>
          <Link href="/report/found" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"><PackageCheck aria-hidden="true" className="h-4 w-4" />Report found</Link>
          {user ? (
            <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label={`Open menu for ${user.name}`} aria-expanded={userMenuOpen} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm font-medium text-slate-800 hover:bg-slate-50">
                  <Avatar src={user.profileImage} name={user.name} className="h-8 w-8" />
                  <span className="max-w-24 truncate">{user.name}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <div className="px-2.5 py-2"><p className="truncate text-sm font-semibold text-slate-900">{user.name}</p><p className="truncate text-xs text-slate-600">{user.email}</p></div>
                <DropdownMenuSeparator className="my-1 h-px bg-slate-200" />
                <DropdownMenuItem asChild><Link href="/dashboard" className="flex items-center gap-2"><LayoutDashboard aria-hidden="true" className="h-4 w-4" />Dashboard</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/my-matches" className="flex items-center gap-2"><Compass aria-hidden="true" className="h-4 w-4" />My matches</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/my-claims" className="flex items-center gap-2"><PackageCheck aria-hidden="true" className="h-4 w-4" />My claims</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/profile" className="flex items-center gap-2"><User aria-hidden="true" className="h-4 w-4" />My profile</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/settings" className="flex items-center gap-2"><Settings aria-hidden="true" className="h-4 w-4" />Settings</Link></DropdownMenuItem>
                {role === "ADMIN" && <DropdownMenuItem asChild><Link href="/admin">Admin panel</Link></DropdownMenuItem>}
                {role === "MODERATOR" && <DropdownMenuItem asChild><Link href="/moderator">Moderator panel</Link></DropdownMenuItem>}
                <DropdownMenuSeparator className="my-1 h-px bg-slate-200" />
                <DropdownMenuItem onSelect={(event) => { event.preventDefault(); void handleLogout(); }} className="text-rose-700 focus:bg-rose-50 focus:text-rose-800"><LogOut aria-hidden="true" className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : <><Link href="/login" className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">Log in</Link><Link href="/register" className="inline-flex min-h-11 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">Get started</Link></>}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {user && <NotificationBell />}
          <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600">
            {mobileMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
        <div className="grid gap-1">
          {navLinks.map((link) => <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} aria-current={pathname === link.href ? "page" : undefined} className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-medium ${pathname === link.href ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-100"}`}>{link.name}</Link>)}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
          <Link href="/report/lost" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-rose-50 px-2 text-xs font-semibold text-rose-800"><SearchX aria-hidden="true" className="h-4 w-4" />Report lost</Link>
          <Link href="/report/found" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-50 px-2 text-xs font-semibold text-emerald-800"><PackageCheck aria-hidden="true" className="h-4 w-4" />Report found</Link>
          {user ? <button type="button" onClick={() => void handleLogout()} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700"><LogOut aria-hidden="true" className="h-4 w-4" />Log out</button> : <><Link href="/login" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-800">Log in</Link><Link href="/register" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 text-sm font-semibold text-white">Get started</Link></>}
        </div>
      </div>}
    </nav>
  );
};
