import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, id, children, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id || generatedId;

    return (
      <label className="grid gap-2 text-sm font-medium text-brand-navy" htmlFor={selectId}>
        {label ? <span>{label}</span> : null}
        <select
          id={selectId}
          className={cn(
            "h-11 rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-navy outline-none transition focus:border-brand-green focus:ring-2 focus:ring-green-100 dark:bg-slate-950/70 dark:focus:ring-green-900/40",
            className,
          )}
          ref={ref}
          {...props}
        >
          {children}
        </select>
      </label>
    );
  },
);
Select.displayName = "Select";

export { Select };
