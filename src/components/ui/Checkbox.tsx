"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

export const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>>(
  ({ className, ...props }, ref) => <CheckboxPrimitive.Root ref={ref} className={cn("h-5 w-5 rounded border border-slate-300 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 data-[state=checked]:border-indigo-600 data-[state=checked]:bg-indigo-600", className)} {...props} />,
);
Checkbox.displayName = "Checkbox";
export function CheckboxIndicator({ className, ...props }: CheckboxPrimitive.CheckboxIndicatorProps) {
  return <CheckboxPrimitive.Indicator className={cn("flex items-center justify-center text-white", className)} {...props}><Check aria-hidden="true" className="h-3.5 w-3.5" /></CheckboxPrimitive.Indicator>;
}
