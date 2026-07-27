"use client";

import * as React from "react";

import {
  DEFAULT_ACCENT,
  DEFAULT_TEMPLATE,
  type AccentId,
  type TemplateId,
} from "./registry";
import type { PaperSize } from "./paper";

/**
 * Template choice is a presentation preference, and the résumé API has no
 * field for it — `ResumeResponse` carries only title, content and target
 * role. So it is persisted locally, per résumé, with a remembered default so
 * the next résumé opens in the style the user last chose.
 *
 * Moving this server-side needs one additional column on the résumé record
 * plus a field on UpdateResumeRequest; the hook's shape would not change.
 */

export interface ResumeStyle {
  template: TemplateId;
  accent: AccentId;
  paper: PaperSize;
}

const DEFAULTS: ResumeStyle = {
  template: DEFAULT_TEMPLATE,
  accent: DEFAULT_ACCENT,
  paper: "A4",
};

const perResumeKey = (id: string) => `docforge:resume-style:${id}`;
const DEFAULTS_KEY = "docforge:resume-style:default";

function read(key: string): Partial<ResumeStyle> | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Partial<ResumeStyle>) : undefined;
  } catch {
    /* Private mode, disabled storage, or corrupt JSON — fall back silently. */
    return undefined;
  }
}

function write(key: string, value: ResumeStyle) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Persistence is a convenience; never break the editor over it. */
  }
}

export function useResumeStyle(resumeId: string) {
  /* Starts at the defaults on both server and first client render so
     hydration matches, then reconciles from storage in an effect. */
  const [style, setStyle] = React.useState<ResumeStyle>(DEFAULTS);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    const stored = read(perResumeKey(resumeId)) ?? read(DEFAULTS_KEY);
    if (stored) setStyle({ ...DEFAULTS, ...stored });
    setHydrated(true);
  }, [resumeId]);

  const update = React.useCallback(
    (patch: Partial<ResumeStyle>) => {
      setStyle((current) => {
        const next = { ...current, ...patch };
        write(perResumeKey(resumeId), next);
        write(DEFAULTS_KEY, next);
        return next;
      });
    },
    [resumeId]
  );

  return { style, update, hydrated };
}
