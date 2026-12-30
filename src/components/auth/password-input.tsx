"use client";

import { useRef, useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { emitAuthSignal } from "./auth-signal";

type PasswordInputProps = Omit<React.ComponentProps<typeof Input>, "type">;

/**
 * Password control with an accessible show/hide toggle. The eye sits on a
 * slim light rail: toggling drives a spark from masked to visible, flares the
 * field, and returns pointer focus to the input so typing never stops.
 * Keeps `type="password"` until the user chooses to reveal it.
 */
export function PasswordInput({
  className,
  onFocus,
  onBlur,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  function toggleVisibility(event: React.MouseEvent<HTMLButtonElement>) {
    const next = !visible;
    setVisible(next);
    emitAuthSignal(next ? "reveal" : "mask");
    // Pointer clicks keep the field hot; keyboard activation keeps focus on
    // the toggle so Space/Enter can flip it again without tabbing back.
    if (event.detail > 0) {
      requestAnimationFrame(() => {
        wrapperRef.current?.querySelector("input")?.focus();
      });
    }
  }

  return (
    <div
      ref={wrapperRef}
      className="auth-password relative"
      data-visible={visible || undefined}
    >
      <Input
        {...props}
        type={visible ? "text" : "password"}
        onFocus={(event) => {
          onFocus?.(event);
          emitAuthSignal("focus");
        }}
        onBlur={(event) => {
          onBlur?.(event);
          emitAuthSignal("blur");
        }}
        className={cn("auth-input pr-14", className)}
      />
      <button
        type="button"
        data-cursor="eye"
        onMouseDown={(event) => event.preventDefault()}
        onClick={toggleVisibility}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        title={visible ? "Hide password" : "Show password"}
        className="auth-eye"
      >
        <span className="auth-eye__glyph" aria-hidden="true">
          {visible ? (
            <EyeOffIcon className="size-[18px]" />
          ) : (
            <EyeIcon className="size-[18px]" />
          )}
        </span>
        <span className="auth-eye__track" aria-hidden="true">
          <span className="auth-eye__spark" />
        </span>
      </button>
    </div>
  );
}
