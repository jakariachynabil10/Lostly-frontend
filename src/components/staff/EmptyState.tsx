import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="staff-card border-dashed px-6 py-12 text-center">
      <Inbox aria-hidden="true" className="mx-auto h-8 w-8 text-[#647083]" />
      <h2 className="mt-3 text-base font-semibold text-[#202224]">{title}</h2>
      <p className="mt-1 text-sm text-[#555E6B]">{description}</p>
    </div>
  );
}
