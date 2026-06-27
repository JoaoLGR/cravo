"use client";

import { useFormStatus } from "react-dom";
import {
  LogIn,
  Mail,
  PlusCircle,
  RefreshCw,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-state";

const icons = {
  logIn: LogIn,
  mail: Mail,
  plusCircle: PlusCircle,
  refreshCw: RefreshCw,
  userPlus: UserPlus,
} satisfies Record<string, LucideIcon>;

type SubmitIconName = keyof typeof icons;

type SubmitButtonProps = Omit<ButtonProps, "type"> & {
  icon?: SubmitIconName;
  pendingLabel?: string;
};

export function SubmitButton({
  children,
  disabled,
  icon,
  pendingLabel = "Carregando",
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const Icon = icon ? icons[icon] : null;

  return (
    <Button
      {...props}
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending}
    >
      {pending ? (
        <LoadingIcon className="h-4 w-4" />
      ) : Icon ? (
        <Icon className="h-4 w-4" />
      ) : null}
      {pending ? pendingLabel : children}
    </Button>
  );
}
