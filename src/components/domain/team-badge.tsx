import Image from "next/image";
import { cn } from "@/lib/utils";

export function TeamBadge({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={`Escudo do ${name}`}
        width={40}
        height={40}
        className={cn("h-10 w-10 object-contain", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-brand-navy",
        className,
      )}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
