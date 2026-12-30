import Link from "next/link";
import { KeyRoundIcon, UserPlusIcon } from "lucide-react";
import { withNextParam } from "@/lib/auth-routes";
import { cn } from "cn";

interface AuthModeSwitchProps {
  active: "login" | "register";
  nextParam: string | null;
}

const ITEMS = [
  { id: "login", label: "Sign in", href: "/login", icon: KeyRoundIcon },
  { id: "register", label: "Create account", href: "/register", icon: UserPlusIcon },
] as const;

/** Sliding access-mode switch shared by the sign-in and sign-up consoles. */
export function AuthModeSwitch({ active, nextParam }: AuthModeSwitchProps) {
  return (
    <nav
      aria-label="Access mode"
      className="auth-mode-switch relative mb-5 grid grid-cols-2 rounded-full border border-border/80 bg-muted/55 p-1 backdrop-blur-md"
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-primary shadow-[0_10px_30px_-12px_var(--primary)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          active === "register" && "translate-x-full",
        )}
      />
      {ITEMS.map((item) => {
        const selected = item.id === active;
        const Icon = item.icon;
        return (
          <Link
            key={item.id}
            href={withNextParam(item.href, nextParam)}
            aria-current={selected ? "page" : undefined}
            className={cn(
              "relative z-10 inline-flex h-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              selected
                ? "text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
