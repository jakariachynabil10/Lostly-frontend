import React from "react";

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
    lost: "bg-red-50 text-alert border-red-200 font-semibold",
    found: "bg-green-50 text-moss border-green-200 font-semibold",
    active: "bg-teal-50 text-tide border-teal-200 font-semibold",
    match_found: "bg-tag text-harbor border-tag font-semibold",
    resolved: "bg-green-50 text-moss border-green-200 font-semibold",
    closed: "bg-mist text-secondary border-hairline font-medium",
    strong: "bg-green-50 text-moss border-green-200 font-bold",
    possible: "bg-teal-50 text-tide border-teal-200 font-bold",
    neutral: "bg-mist text-secondary border-hairline font-medium",
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border ${sizeClasses} ${variantClasses} ${className}`}
    >
      {children}
    </span>
  );
};
