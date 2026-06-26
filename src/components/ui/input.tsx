import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, helperText, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <label className="grid gap-2 text-sm font-medium text-brand-navy" htmlFor={inputId}>
        {label ? <span>{label}</span> : null}
        <input
          id={inputId}
          className={cn(
            "h-11 rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-navy outline-none transition placeholder:text-brand-muted focus:border-brand-green focus:ring-2 focus:ring-green-100 dark:bg-slate-950/70 dark:focus:ring-green-900/40",
            className,
          )}
          ref={ref}
          {...props}
        />
        {helperText ? (
          <span className="text-xs font-normal text-brand-muted">{helperText}</span>
        ) : null}
      </label>
    );
  },
);
Input.displayName = "Input";

export { Input };
