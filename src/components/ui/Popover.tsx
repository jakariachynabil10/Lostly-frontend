"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../../lib/utils";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export function PopoverContent({ className, ...props }: PopoverPrimitive.PopoverContentProps) {
  return <PopoverPrimitive.Portal><PopoverPrimitive.Content sideOffset={6} className={cn("z-50 rounded-xl border border-slate-200 bg-white p-4 shadow-lg", className)} {...props} /></PopoverPrimitive.Portal>;
}
