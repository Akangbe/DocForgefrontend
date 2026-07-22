import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * True only for a same-origin, internal app path — safe to redirect to
 * without an open-redirect risk. Rejects protocol-relative ("//evil.com")
 * and backslash ("/\evil.com") variants that a naive `startsWith("/")`
 * check would let through, since browsers can resolve both as external.
 */
export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path) return false
  if (!path.startsWith("/")) return false
  if (path.startsWith("//") || path.startsWith("/\\")) return false
  return true
}
