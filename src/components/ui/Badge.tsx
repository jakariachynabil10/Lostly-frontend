import React from "react";
import { Check, CircleHelp, PackageCheck, PackageX, X } from "lucide-react";

interface BadgeProps {
  children: React.ReactNode;
  variant?:
    | "lost"
    | "found"
    | "active"
    | "match_found"
    | "resolved"
    | "closed"
    | "strong"
    | "possible"
    | "neutral";
  size?: "sm" | "md";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  size = "md",
  className = "",
}) => {
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  const variantClasses = {
    lost: "bg-rose-50 text-rose-700 border-rose-200 font-semibold",
    found: "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold",
    active: "bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold",
    match_found: "bg-amber-50 text-amber-800 border-amber-200 font-semibold",
    resolved: "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold",
    closed: "bg-mist text-secondary border-hairline font-medium",
    strong: "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold",
    possible: "bg-indigo-50 text-indigo-800 border-indigo-200 font-bold",
    neutral: "bg-slate-100 text-slate-700 border-slate-200 font-medium",
  }[variant];
  const StatusIcon = variant === "lost" ? PackageX : variant === "found" ? PackageCheck : variant === "resolved" || variant === "strong" ? Check : variant === "closed" ? X : variant === "possible" ? CircleHelp : null;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border ${sizeClasses} ${variantClasses} ${className}`}
    >
      {StatusIcon && <StatusIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
      {children}
    </span>
  );
};
