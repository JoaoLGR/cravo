import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-green text-white shadow-soft hover:bg-green-700 focus-visible:outline-brand-green",
        secondary:
          "border border-brand-border bg-white text-brand-navy hover:bg-slate-50 focus-visible:outline-brand-green dark:bg-slate-900 dark:hover:bg-slate-800",
        destructive:
          "bg-red-500 text-white hover:bg-red-600 focus-visible:outline-red-500",
        ghost:
          "bg-transparent text-brand-text hover:bg-slate-100 focus-visible:outline-brand-green dark:hover:bg-slate-800",
        dark:
          "bg-brand-navy text-white hover:bg-slate-800 focus-visible:outline-brand-navy",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-4",
        lg: "h-12 px-5 text-base",
        icon: "h-10 w-10 px-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
