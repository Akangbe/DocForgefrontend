import { diffLines } from "diff";

export type DiffLine =
  | { type: "context" | "add" | "remove"; text: string }
  | { type: "collapsed"; count: number };

const CONTEXT_LINES = 1;
const COLLAPSE_THRESHOLD = 4;

/* Line-level diff with unchanged runs collapsed to a placeholder — a
   whole-resume rewrite is mostly unchanged lines, and showing all of them
   buries the handful that actually moved. */
export function computeLineDiff(before: string, after: string): DiffLine[] {
  const parts = diffLines(before, after);
  const flat: { type: "context" | "add" | "remove"; text: string }[] = [];

  for (const part of parts) {
    const type = part.added ? "add" : part.removed ? "remove" : "context";
    const lines = part.value.split("\n");
    if (lines[lines.length - 1] === "") lines.pop();
    for (const text of lines) flat.push({ type, text });
  }

  const result: DiffLine[] = [];
  let i = 0;
  while (i < flat.length) {
    if (flat[i]!.type !== "context") {
      result.push(flat[i]!);
      i += 1;
      continue;
    }
    let runEnd = i;
    while (runEnd < flat.length && flat[runEnd]!.type === "context") runEnd += 1;
    const runLength = runEnd - i;

    if (runLength <= COLLAPSE_THRESHOLD) {
      for (let j = i; j < runEnd; j += 1) result.push(flat[j]!);
    } else {
      const leadingContext = i > 0 ? CONTEXT_LINES : 0;
      const trailingContext = runEnd < flat.length ? CONTEXT_LINES : 0;
      for (let j = i; j < i + leadingContext; j += 1) result.push(flat[j]!);
      const collapsedCount = runLength - leadingContext - trailingContext;
      if (collapsedCount > 0) result.push({ type: "collapsed", count: collapsedCount });
      for (let j = runEnd - trailingContext; j < runEnd; j += 1) result.push(flat[j]!);
    }
    i = runEnd;
  }

  return result;
}
