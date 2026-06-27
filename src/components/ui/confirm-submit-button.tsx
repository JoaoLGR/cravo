"use client";

import { useId, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { useFormStatus } from "react-dom";
import { LogOut, ShieldAlert, UserMinus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-state";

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
  pendingLabel = "Processando",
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
  pendingLabel?: string;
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
  const { pending } = useFormStatus();
  const titleId = useId();
  const descriptionId = useId();
  const Icon = icon ? icons[icon] : null;

  function openConfirmation(event: MouseEvent<HTMLButtonElement>) {
    if (pending) return;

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
            disabled={pending}
            onClick={() => setOpen(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant || variant}
            disabled={pending}
            aria-busy={pending}
            onClick={submitOriginalForm}
          >
            {pending ? (
              <LoadingIcon className="h-4 w-4" />
            ) : Icon ? (
              <Icon className="h-4 w-4" />
            ) : null}
            {pending ? pendingLabel : confirmLabel}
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
        disabled={pending}
        aria-busy={pending}
        onClick={openConfirmation}
      >
        {pending ? (
          <LoadingIcon className="h-4 w-4" />
        ) : Icon ? (
          <Icon className="h-4 w-4" />
        ) : null}
        {titleOnly ? (
          <span className="sr-only">{pending ? pendingLabel : buttonLabel}</span>
        ) : pending ? (
          pendingLabel
        ) : (
          buttonLabel
        )}
      </Button>

      {modal && typeof document !== "undefined"
        ? createPortal(modal, document.body)
        : null}
    </>
  );
}
