import { cn } from "@/lib/utils";

export function SectionHeader({ title, children, inverse = false, className }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 className="text-title">{title}</h2>
      {children && (
        <p className={cn("mt-4 text-lead", inverse ? "text-slate-inverse" : "text-slate")}>{children}</p>
      )}
    </div>
  );
}
