"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export const Accordion = AccordionPrimitive.Root;
export function AccordionItem({ className, ...props }: AccordionPrimitive.AccordionItemProps) {
  return <AccordionPrimitive.Item className={cn("border-b border-slate-200", className)} {...props} />;
}
export function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.AccordionTriggerProps) {
  return <AccordionPrimitive.Header><AccordionPrimitive.Trigger className={cn("flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600", className)} {...props}>{children}<ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-200 data-[state=open]:rotate-180" /></AccordionPrimitive.Trigger></AccordionPrimitive.Header>;
}
export function AccordionContent({ className, ...props }: AccordionPrimitive.AccordionContentProps) {
  return <AccordionPrimitive.Content className={cn("overflow-hidden text-sm text-slate-600 data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up", className)} {...props} />;
}
