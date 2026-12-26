import { cn } from "@/lib/utils";

export const controlClasses = (error) =>
  cn(
    "w-full rounded-[4px] border bg-paper px-4 py-3 text-base text-ink placeholder:text-slate transition-[border-color,box-shadow] duration-200",
    "focus:outline-none focus-visible:outline-none focus:ring-3",
    error
      ? "border-danger focus:border-danger focus:ring-danger/15"
      : "border-line-strong hover:border-slate focus:border-ink focus:ring-emerald/30"
  );
