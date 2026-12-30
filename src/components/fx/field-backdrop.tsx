"use client";

import { SignalField } from "@/components/fx/signal-field";

interface FieldBackdropProps {
  /** Keep the reactive field pinned to the viewport inside tall scrolly sections. */
  sticky?: boolean;
}

/**
 * Shared reactive grid layer for landing sections that use `.field-zone`.
 * Sits under section content and wakes up as the pointer travels across it.
 */
export function FieldBackdrop({ sticky = false }: FieldBackdropProps) {
  if (sticky) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 z-0 -mb-[100svh] h-svh w-full overflow-hidden"
      >
        <SignalField
          className="z-0"
          cellSize={52}
          appearance="surface"
          baseGrid={false}
          ambient={false}
          gridOrigin="start"
          listenOn="section"
        />
      </div>
    );
  }

  return (
    <SignalField
      className="z-0"
      cellSize={52}
      appearance="surface"
      baseGrid={false}
      ambient={false}
      gridOrigin="start"
    />
  );
}
