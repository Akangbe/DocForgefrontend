import * as React from "react";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

interface UseAutosaveOptions<T> {
  value: T;
  onSave: (value: T) => Promise<unknown>;
  delayMs?: number;
  enabled?: boolean;
}

/**
 * Debounced autosave.
 *
 * The dirty check compares a *serialisation* of the value, not the value
 * itself. Call sites pass an object literal — `{ title, content }` — which is
 * a new reference on every render, so a reference comparison is never equal
 * and the hook saved in a permanent loop: save → setStatus("saved") →
 * re-render → fresh object → "changed" → save again, once per delay interval
 * for as long as the editor stayed open.
 *
 * Comparing content means an unchanged document settles after exactly one
 * write, and the effect no longer re-arms itself.
 */
export function useAutosave<T>({
  value,
  onSave,
  delayMs = 1500,
  enabled = true,
}: UseAutosaveOptions<T>) {
  const [status, setStatus] = React.useState<AutosaveStatus>("idle");

  const serialized = React.useMemo(() => JSON.stringify(value), [value]);
  const savedRef = React.useRef(serialized);

  /* Kept in refs so neither identity re-triggers the effect. */
  const onSaveRef = React.useRef(onSave);
  onSaveRef.current = onSave;
  const valueRef = React.useRef(value);
  valueRef.current = value;

  React.useEffect(() => {
    if (!enabled) return;
    if (serialized === savedRef.current) return;

    setStatus("saving");
    let cancelled = false;

    const timeout = setTimeout(async () => {
      try {
        await onSaveRef.current(valueRef.current);
        if (cancelled) return;
        /* Record what was actually written, so a change made *during* the
           request is still detected as dirty afterwards. */
        savedRef.current = serialized;
        setStatus("saved");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }, delayMs);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [serialized, delayMs, enabled]);

  const markSaved = React.useCallback((v: T) => {
    savedRef.current = JSON.stringify(v);
    setStatus("saved");
  }, []);

  return { status, markSaved };
}
