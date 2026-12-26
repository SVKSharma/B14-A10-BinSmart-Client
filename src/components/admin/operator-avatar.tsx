import Image from "next/image";
import { cn } from "cn";
import { operatorInitials } from "@/lib/admin-operators";

interface OperatorAvatarProps {
  name: string;
  image: string | null;
  className?: string;
  sizes?: string;
  alt?: string;
  /** Typography for the fallback initials; scale it with larger avatars. */
  textClassName?: string;
}

/** Operator avatar: uploaded photo when present, otherwise name initials. */
export function OperatorAvatar({
  name,
  image,
  className,
  sizes = "44px",
  alt = "",
  textClassName = "text-sm",
}: OperatorAvatarProps) {
  if (image) {
    return (
      <span
        className={cn(
          "relative block size-11 shrink-0 overflow-hidden rounded-full bg-muted ring-1 ring-foreground/10",
          className,
        )}
      >
        <Image
          src={image}
          alt={alt}
          fill
          unoptimized
          sizes={sizes}
          className="object-cover"
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-primary ring-1 ring-primary/15",
        className,
      )}
    >
      <span
        className={cn(
          "metric leading-none font-semibold tracking-[-0.02em]",
          textClassName,
        )}
      >
        {operatorInitials(name)}
      </span>
    </span>
  );
}
