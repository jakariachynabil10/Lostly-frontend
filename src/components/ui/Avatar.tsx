import React from "react";
import Image from "next/image";
import { cn } from "../../lib/utils";

interface AvatarProps {
  src?: string | null;
  name: string;
  className?: string;
}

export function Avatar({ src, name, className }: AvatarProps) {
  return (
    <span className={cn("relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-sm font-semibold text-indigo-800", className)}>
      {src ? <Image src={src} alt={name} fill unoptimized className="object-cover" /> : <span aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</span>}
    </span>
  );
}
