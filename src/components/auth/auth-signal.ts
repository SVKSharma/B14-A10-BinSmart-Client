export type AuthSignalKind =
  | "focus"
  | "blur"
  | "reveal"
  | "mask"
  | "submit"
  | "success"
  | "error";

type AuthSignalListener = (kind: AuthSignalKind) => void;

const listeners = new Set<AuthSignalListener>();

/** Broadcast an auth interaction so the ambient signal field can react. */
export function emitAuthSignal(kind: AuthSignalKind): void {
  for (const listener of listeners) listener(kind);
}

export function subscribeAuthSignal(listener: AuthSignalListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
