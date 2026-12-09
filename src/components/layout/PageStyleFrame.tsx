import React from "react";

export function PageStyleFrame({ children }: { children: React.ReactNode }) {
  return <div className="page-style-frame is-glass">{children}</div>;
}
