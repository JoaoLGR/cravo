"use client";

import { useId, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { LogOut, ShieldAlert, UserMinus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

const icons = {
  logout: LogOut,
  shieldAlert: ShieldAlert,
  userMinus: UserMinus,
};

type ConfirmIconName = keyof typeof icons;

export function ConfirmSubmitButton({
  buttonLabel,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  icon,
  variant = "primary",
  confirmVariant,
  size = "md",
  className,
  titleOnly,
}: {
  buttonLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  icon?: ConfirmIconName;
  variant?: ButtonProps["variant"];
  confirmVariant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  titleOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const Icon = icon ? icons[icon] : null;

  function openConfirmation(event: MouseEvent<HTMLButtonElement>) {
    formRef.current = event.currentTarget.form;
    setOpen(true);
  }

  function submitOriginalForm() {
    formRef.current?.requestSubmit();
  }

  const modal = open ? (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-md rounded-lg border border-brand-border bg-white p-4 shadow-soft dark:bg-slate-900"
      >
        <div className="grid gap-2">
          <h2
            id={titleId}
            className="font-display text-lg font-semibold text-brand-navy"
          >
            {title}
          </h2>
          <p id={descriptionId} className="text-sm text-brand-muted">
            {description}
          </p>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOpen(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant || variant}
            onClick={submitOriginalForm}
          >
            {Icon ? <Icon className="h-4 w-4" /> : null}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        title={titleOnly ? buttonLabel : undefined}
        onClick={openConfirmation}
      >
        {Icon ? <Icon className="h-4 w-4" /> : null}
        {titleOnly ? <span className="sr-only">{buttonLabel}</span> : buttonLabel}
      </Button>

      {modal && typeof document !== "undefined"
        ? createPortal(modal, document.body)
        : null}
    </>
  );
}
