import React from "react";
import type { ElementType } from "react";
import { cn } from "../../lib/utils";

export function PageContainer({ as: Component = "div", className, ...props }: React.HTMLAttributes<HTMLDivElement> & { as?: ElementType }) {
  return <Component className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ title, description, action, className, ...props }: SectionHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between", className)} {...props}>
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
        {description && <p className="max-w-[68ch] text-sm leading-6 text-slate-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}
