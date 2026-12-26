import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/* Square on the left, half-round on the right: the lower form of the logo. */
const base =
  "group/button inline-flex min-h-12 items-center justify-center gap-3 rounded-l-[4px] rounded-r-full pl-5 pr-6 py-2.5 " +
  "text-base font-medium leading-tight transition-[background-color,border-color,color,transform] duration-200 ease-brand " +
  "active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100";

const variants = {
  primary: "bg-action text-on-action hover:bg-action-hover",
  accent: "bg-emerald text-on-accent hover:bg-accent-soft",
  outline: "border border-line-strong text-ink hover:border-ink hover:bg-mist",
  "outline-dark": "border border-ink/40 text-ink hover:border-ink hover:bg-ink/5",
};

/* Renders a router link (`to`), a plain link (`href`) or a button. */
export function Button({ to, href, variant = "primary", className, children, ...props }) {
  const classes = cn(base, variants[variant], className);
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>;
  if (href) return <a href={href} className={classes} {...props}>{children}</a>;
  return <button type="button" className={classes} {...props}>{children}</button>;
}

export function TextLink({ to, href, className, children, ...props }) {
  const classes = cn(
    "font-medium underline decoration-emerald decoration-2 underline-offset-[6px] transition-[text-underline-offset] duration-200 hover:underline-offset-[9px]",
    className
  );
  return to ? (
    <Link to={to} className={classes} {...props}>{children}</Link>
  ) : (
    <a href={href} className={classes} {...props}>{children}</a>
  );
}
