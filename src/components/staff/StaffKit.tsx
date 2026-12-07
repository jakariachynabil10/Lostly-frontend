import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export function PageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-[28px] font-bold leading-9 text-[#202224]">{title}</h2><p className="mt-1 text-sm text-[#555E6B]">{description}</p></div>{action && <div className="shrink-0">{action}</div>}</header>;
}

export function StatCard({ label, value, icon: Icon, tone = "blue" }: { label: string; value: ReactNode; icon: LucideIcon; tone?: "blue" | "purple" | "yellow" | "green" | "orange" }) {
  const colors = { blue: ["#EAF0FF", "#315FC4"], purple: ["#EFEEFF", "#655ED5"], yellow: ["#FFF3D6", "#755500"], green: ["#E7F5ED", "#187648"], orange: ["#FDECE5", "#A8441E"] };
  const [background, foreground] = colors[tone];
  return <article className="staff-card flex min-h-[132px] items-center justify-between gap-4 p-5"><div className="min-w-0"><p className="text-sm font-semibold text-[#555E6B]">{label}</p><p className="mt-2 text-[30px] font-extrabold leading-9 tabular-nums text-[#202224]">{value}</p></div><span aria-hidden="true" style={{ backgroundColor: background, color: foreground }} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"><Icon className="h-6 w-6" /></span></article>;
}

export function DataCard({ title, count, toolbar, children }: { title: string; count?: number; toolbar?: ReactNode; children: ReactNode }) {
  return <section className="staff-card overflow-hidden"><header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E9F0] px-5 py-4"><h3 className="text-lg font-semibold text-[#202224]">{title}{count !== undefined && <span className="ml-2 text-sm font-medium text-[#555E6B]">{count}</span>}</h3>{toolbar}</header>{children}</section>;
}

export function FilterBar({ children, onSubmit }: { children: ReactNode; onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return <form onSubmit={onSubmit} className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-[#E6E9F0] bg-white p-4">{children}</form>;
}

export function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return <section className="staff-card p-5"><h3 className="text-lg font-semibold text-[#202224]">{title}</h3>{children}</section>;
}
