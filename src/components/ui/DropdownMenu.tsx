"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { cn } from "../../lib/utils";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;
export const DropdownMenuGroup = Menu.Group;
export function DropdownMenuItem({ className, ...props }: Menu.DropdownMenuItemProps) {
  return <Menu.Item className={cn("flex min-h-10 cursor-default select-none items-center rounded-md px-2.5 text-sm text-slate-700 outline-none focus:bg-slate-100 focus:text-slate-900", className)} {...props} />;
}
export const DropdownMenuCheckboxItem = Menu.CheckboxItem;
export const DropdownMenuRadioGroup = Menu.RadioGroup;
export const DropdownMenuRadioItem = Menu.RadioItem;
export const DropdownMenuLabel = Menu.Label;
export const DropdownMenuSeparator = Menu.Separator;

export function DropdownMenuContent({ className, ...props }: Menu.DropdownMenuContentProps) {
  return <Menu.Portal><Menu.Content sideOffset={6} className={cn("z-50 min-w-40 rounded-xl border border-slate-200 bg-white p-1.5 text-sm shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out", className)} {...props} /></Menu.Portal>;
}
