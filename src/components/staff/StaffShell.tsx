"use client";

import Link from "next/link";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity, ChartNoAxesCombined, ChevronDown, ClipboardList, FileText,
  GitCompareArrows, LayoutDashboard, LogOut, Menu, MessageSquare, Scale,
  Settings, Shield, ShieldAlert, Tags, Users, X,
} from "lucide-react";
import { RoleGuard } from "../auth/RoleGuard";
import { NotificationBell } from "../layout/NotificationBell";
import { useAuth } from "../../context/AuthContext";
import { UserRole } from "../../types";

interface StaffShellProps {
  children: ReactNode;
  adminOnly?: boolean;
  className?: string;
}

const adminItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Reports", href: "/admin/reports", icon: FileText },
  { label: "Claims", href: "/admin/claims", icon: MessageSquare },
  { label: "Matches", href: "/admin/matches", icon: GitCompareArrows },
  { label: "Suspicious activity", href: "/admin/suspicious-activities", icon: ShieldAlert },
  { label: "Trust and safety", href: "/admin/trust-safety", icon: Scale },
  { label: "Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
  { label: "Audit logs", href: "/admin/audit-logs", icon: ClipboardList },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const moderatorItems = [
  { label: "Overview", href: "/moderator", icon: LayoutDashboard },
  { label: "Users", href: "/moderator/users", icon: Users },
  { label: "Reports", href: "/moderator/reports", icon: FileText },
  { label: "Claims", href: "/moderator/claims", icon: MessageSquare },
  { label: "Suspicious activity", href: "/moderator/suspicious-activities", icon: ShieldAlert },
  { label: "Trust and safety", href: "/moderator/trust-safety", icon: Scale },
];

const titles: Record<string, string> = {
  users: "Users", reports: "Reports", claims: "Claims", matches: "Matches",
  "suspicious-activities": "Suspicious activity", "trust-safety": "Trust and safety",
  analytics: "Analytics", "audit-logs": "Audit logs", categories: "Categories", settings: "Settings",
};

function pageTitle(pathname: string, adminOnly: boolean) {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 1) return adminOnly ? "Admin overview" : "Moderator overview";
  return titles[parts[1]] ?? "Staff details";
}

function StaffNavigation({ adminOnly, pathname, onNavigate }: { adminOnly: boolean; pathname: string; onNavigate?: () => void }) {
  const items = adminOnly ? adminItems : moderatorItems;
  return (
    <nav aria-label={`${adminOnly ? "Admin" : "Moderator"} navigation`} className="space-y-1">
      <p className="px-3 pb-2 pt-4 text-[11px] font-bold uppercase tracking-[.12em] text-[#687385]">Workspace</p>
      {items.map(({ label, href, icon: Icon }) => {
        const active = pathname === href || (href !== (adminOnly ? "/admin" : "/moderator") && pathname.startsWith(`${href}/`));
        return (
          <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined}
            className={`group relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold ${active ? "bg-[#315FC4] text-white shadow-sm" : "text-[#4D5868] hover:bg-[#EAF0FF] hover:text-[#244B9F]"}`}>
            {active && <span aria-hidden="true" className="absolute -left-3 h-7 w-1 rounded-r-full bg-[#315FC4]" />}
            <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function StaffShell({ children, adminOnly = false, className = "" }: StaffShellProps) {
  const allowedRoles: readonly UserRole[] = adminOnly ? ["ADMIN"] : ["MODERATOR", "ADMIN"];
  const { user, logout } = useAuth();
  const pathname = usePathname() ?? (adminOnly ? "/admin" : "/moderator");
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const currentTitle = pageTitle(pathname, adminOnly);
  const breadcrumbs = useMemo(() => pathname.split("/").filter(Boolean).slice(1).map((part) => titles[part] ?? "Details"), [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = drawerRef.current?.querySelector<HTMLElement>("button, a[href]");
    first?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const elements = [...drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
      if (!elements.length) return;
      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) { event.preventDefault(); lastElement.focus(); }
      else if (!event.shiftKey && document.activeElement === lastElement) { event.preventDefault(); firstElement.focus(); }
    };
    document.addEventListener("keydown", trap);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", trap); };
  }, [drawerOpen]);

  useEffect(() => {
    if (!profileOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setProfileOpen(false); return; }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const items = [...(profileRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
      if (!items.length) return;
      event.preventDefault();
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : event.key === "ArrowDown" ? (current + 1) % items.length : (current - 1 + items.length) % items.length;
      items[next].focus();
    };
    const outside = (event: MouseEvent) => { if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false); };
    document.addEventListener("keydown", close);
    document.addEventListener("mousedown", outside);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("mousedown", outside); };
  }, [profileOpen]);

  const handleLogout = async () => { await logout(); router.push("/"); };
  const roleLabel = adminOnly ? "Admin" : "Moderator";

  return (
    <RoleGuard allowedRoles={allowedRoles}>
      <div className={`staff-theme ${className}`}>
        <a href="#staff-main" className="skip-link">Skip to content</a>
        <aside aria-label={`${roleLabel} panel`} className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-[#E6E9F0] bg-white px-4 py-5 lg:flex">
          <Link href={adminOnly ? "/admin" : "/moderator"} aria-label="Lostly staff home" className="flex h-12 items-center gap-3 px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#315FC4] text-white"><Shield aria-hidden="true" className="h-5 w-5" /></span>
            <span className="text-xl font-extrabold tracking-tight text-[#202224]">Lostly</span>
          </Link>
          <StaffNavigation adminOnly={adminOnly} pathname={pathname} />
          <div className="mt-auto space-y-1 border-t border-[#E6E9F0] pt-4">
            <Link href="/" className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-[#4D5868] hover:bg-[#EAF0FF]"><Activity aria-hidden="true" className="h-5 w-5" />Back to site</Link>
            <button type="button" onClick={() => void handleLogout()} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold text-[#4D5868] hover:bg-[#FDECEA] hover:text-[#B42318]"><LogOut aria-hidden="true" className="h-5 w-5" />Log out</button>
          </div>
        </aside>

        <div className="min-h-screen lg:pl-[260px]">
          <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#E6E9F0] bg-white px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button ref={menuButtonRef} type="button" aria-label="Open navigation" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E6E9F0] text-[#4D5868] hover:bg-[#F5F6FA] lg:hidden"><Menu aria-hidden="true" className="h-5 w-5" /></button>
              <div className="min-w-0">
                <div aria-label="Breadcrumb" className="hidden items-center gap-2 text-xs text-[#555E6B] sm:flex">
                  <span>Lostly</span>{breadcrumbs.map((crumb, index) => <span key={`${crumb}-${index}`} className="before:mr-2 before:text-[#8992A0] before:content-['/']">{crumb}</span>)}
                </div>
                <h1 className="truncate text-xl font-bold leading-7 text-[#202224] sm:text-[22px]">{currentTitle}</h1>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <NotificationBell />
              <span className="hidden rounded-full bg-[#EAF0FF] px-3 py-1.5 text-xs font-bold text-[#244B9F] sm:inline-flex">{roleLabel}</span>
              <div className="relative" ref={profileRef}>
                <button type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-haspopup="menu" aria-label={`Profile menu for ${user?.name ?? roleLabel}`} className="flex min-h-11 items-center gap-2 rounded-full border border-[#E6E9F0] bg-white py-1 pl-1 pr-2 hover:bg-[#F5F6FA] sm:pr-3">
                  <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF0FF] text-xs font-bold text-[#244B9F]">{user?.name?.slice(0, 1).toUpperCase() ?? "L"}</span>
                  <span className="hidden max-w-28 truncate text-sm font-semibold text-[#202224] sm:block">{user?.name ?? roleLabel}</span><ChevronDown aria-hidden="true" className="hidden h-4 w-4 text-[#555E6B] sm:block" />
                </button>
                {profileOpen && <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-[#E6E9F0] bg-white p-2 shadow-xl">
                  <p className="truncate px-3 py-2 text-sm font-semibold text-[#202224]">{user?.name ?? roleLabel}</p>
                  <p className="px-3 pb-2 text-xs text-[#555E6B]">{roleLabel}</p>
                  <Link role="menuitem" href="/" onClick={() => setProfileOpen(false)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-[#4D5868] hover:bg-[#F5F6FA]">Back to site</Link>
                  <button role="menuitem" type="button" onClick={() => void handleLogout()} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-[#B42318] hover:bg-[#FDECEA]">Log out</button>
                </div>}
              </div>
            </div>
          </header>
          <div id="staff-main" tabIndex={-1} className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </div>

        {drawerOpen && <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close navigation overlay" onClick={() => { setDrawerOpen(false); menuButtonRef.current?.focus(); }} className="absolute inset-0 h-full w-full bg-[#111827]/45" />
          <aside ref={drawerRef} role="dialog" aria-modal="true" aria-label={`${roleLabel} navigation`} className="absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col overflow-y-auto bg-white px-4 py-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <Link href={adminOnly ? "/admin" : "/moderator"} onClick={() => setDrawerOpen(false)} className="flex h-12 items-center gap-3 px-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#315FC4] text-white"><Shield aria-hidden="true" className="h-5 w-5" /></span><span className="text-xl font-extrabold text-[#202224]">Lostly</span></Link>
              <button type="button" aria-label="Close navigation" onClick={() => { setDrawerOpen(false); menuButtonRef.current?.focus(); }} className="flex h-11 w-11 items-center justify-center rounded-lg text-[#4D5868] hover:bg-[#F5F6FA]"><X aria-hidden="true" className="h-5 w-5" /></button>
            </div>
            <StaffNavigation adminOnly={adminOnly} pathname={pathname} onNavigate={() => setDrawerOpen(false)} />
            <div className="mt-auto space-y-1 border-t border-[#E6E9F0] pt-4">
              <Link href="/" onClick={() => setDrawerOpen(false)} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-[#4D5868]">Back to site</Link>
              <button type="button" onClick={() => void handleLogout()} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold text-[#B42318]"><LogOut aria-hidden="true" className="h-5 w-5" />Log out</button>
            </div>
          </aside>
        </div>}
      </div>
    </RoleGuard>
  );
}
