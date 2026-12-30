import { cn } from "@/lib/utils";

/* A phone, sized by its height. */
export function PhoneFrame({ className, children }) {
  return (
    <div className={cn("on-light aspect-[414/848] rounded-[3.1rem] bg-navy p-3 shadow-float", className)}>
      <div className="relative h-full overflow-hidden rounded-[2.4rem] bg-white">{children}</div>
    </div>
  );
}
