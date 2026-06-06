import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// cn = conditional className merge helper (standard shadcn utility)
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
