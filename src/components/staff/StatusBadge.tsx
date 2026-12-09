import { Circle, CircleCheck, CircleX, Clock3 } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

const styles: Record<string, { className: string; label: string; icon: typeof Circle }> = {
  ACTIVE: { className: "bg-[#E7F5ED] text-[#17623C]", label: "Active", icon: CircleCheck },
  INACTIVE: { className: "bg-[#F0F2F5] text-[#424B57]", label: "Inactive", icon: CircleX },
  OPEN: { className: "bg-[#FFF3D6] text-[#694A00]", label: "Open", icon: Clock3 },
  UNDER_REVIEW: {
    className: "bg-[#EAF0FF] text-[#244B9F]",
    label: "Under review",
    icon: Clock3,
  },
  DISMISSED: { className: "bg-[#F0F2F5] text-[#424B57]", label: "Dismissed", icon: CircleX },
  SUSPENDED: { className: "bg-[#FFF3D6] text-[#694A00]", label: "Suspended", icon: Clock3 },
  BANNED: { className: "bg-[#FDECEA] text-[#A32218]", label: "Banned", icon: CircleX },
  DEACTIVATED: { className: "bg-[#F0F2F5] text-[#424B57]", label: "Deactivated", icon: CircleX },
  GOOD: { className: "bg-[#E7F5ED] text-[#17623C]", label: "Good", icon: CircleCheck },
  POTENTIAL_FRAUD: { className: "bg-[#FFF3D6] text-[#694A00]", label: "Potential fraud", icon: Clock3 },
  FRAUD: { className: "bg-[#FDECEA] text-[#A32218]", label: "Fraud", icon: CircleX },
  LOW: { className: "bg-[#E7F5ED] text-[#17623C]", label: "Low", icon: CircleCheck },
  MEDIUM: { className: "bg-[#FFF3D6] text-[#694A00]", label: "Medium", icon: Clock3 },
  HIGH: { className: "bg-[#FDECEA] text-[#A32218]", label: "High", icon: CircleX },
  PENDING: { className: "bg-[#FFF3D6] text-[#694A00]", label: "Pending", icon: Clock3 },
  APPROVED: { className: "bg-[#E7F5ED] text-[#17623C]", label: "Approved", icon: CircleCheck },
  REJECTED: { className: "bg-[#FDECEA] text-[#A32218]", label: "Rejected", icon: CircleX },
  COMPLETED: { className: "bg-[#E7F5ED] text-[#17623C]", label: "Completed", icon: CircleCheck },
  ADMIN: { className: "bg-[#EAF0FF] text-[#244B9F]", label: "Admin", icon: Circle },
  MODERATOR: { className: "bg-[#EFEEFF] text-[#5149B7]", label: "Moderator", icon: Circle },
  USER: { className: "bg-[#F0F2F5] text-[#424B57]", label: "User", icon: Circle },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const badge = styles[status] ?? {
    className: "bg-[#F0F2F5] text-[#424B57]",
    label: status.replaceAll("_", " "),
    icon: Circle,
  };
  const Icon = badge.icon;

  return (
    <span className={`inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badge.className}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {badge.label}
    </span>
  );
}
