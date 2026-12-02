import { Circle, CircleCheck, CircleX, Clock3 } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

const styles: Record<string, { className: string; label: string; icon: typeof Circle }> = {
  ACTIVE: { className: "bg-emerald-50 text-emerald-800", label: "Active", icon: CircleCheck },
  INACTIVE: { className: "bg-slate-100 text-slate-700", label: "Inactive", icon: CircleX },
  OPEN: { className: "bg-amber-50 text-amber-800", label: "Open", icon: Clock3 },
  UNDER_REVIEW: {
    className: "bg-blue-50 text-blue-800",
    label: "Under review",
    icon: Clock3,
  },
  DISMISSED: { className: "bg-slate-100 text-slate-700", label: "Dismissed", icon: CircleX },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const badge = styles[status] ?? {
    className: "bg-slate-100 text-slate-700",
    label: status.replaceAll("_", " "),
    icon: Circle,
  };
  const Icon = badge.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${badge.className}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {badge.label}
    </span>
  );
}
