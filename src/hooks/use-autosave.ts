import * as React from "react";

export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

interface UseAutosaveOptions<T> {
  value: T;
  onSave: (value: T) => Promise<unknown>;
  delayMs?: number;
  enabled?: boolean;
}

export function useAutosave<T>({
  value,
  onSave,
  delayMs = 1500,
  enabled = true,
}: UseAutosaveOptions<T>) {
  const [status, setStatus] = React.useState<AutosaveStatus>("idle");
  const savedValueRef = React.useRef(value);
  const onSaveRef = React.useRef(onSave);
  onSaveRef.current = onSave;

  React.useEffect(() => {
    if (!enabled) return;
    if (value === savedValueRef.current) return;

    setStatus("saving");
    const timeout = setTimeout(async () => {
      try {
        await onSaveRef.current(value);
        savedValueRef.current = value;
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, delayMs);

    return () => clearTimeout(timeout);
     
  }, [value, delayMs, enabled]);

  const markSaved = React.useCallback((v: T) => {
    savedValueRef.current = v;
    setStatus("saved");
  }, []);

  return { status, markSaved };
}
