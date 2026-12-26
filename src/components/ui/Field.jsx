import { cn } from "@/lib/utils";
import { controlClasses } from "./controlClasses";

export function FieldShell({ id, label, error, hint, children }) {
  return (
    <div>
      <label id={`${id}-label`} htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="pop-in mt-2 text-[0.9375rem] text-danger">{error}</p>
      ) : (
        hint && <p id={`${id}-note`} className="mt-2 text-[0.9375rem] text-slate">{hint}</p>
      )}
    </div>
  );
}

export function Field({ as: Control = "input", id, label, error, hint, className, ...props }) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={cn(controlClasses(error), Control === "textarea" && "min-h-36 resize-y", className)}
        {...props}
      />
    </FieldShell>
  );
}
