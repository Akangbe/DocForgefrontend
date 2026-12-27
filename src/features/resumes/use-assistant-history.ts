"use client";

import * as React from "react";

import type { AtsReviewResponse, JobMatchResponse } from "@/types";

export type AssistantRunType = "tailor" | "ats" | "job-match" | "assist";

interface AssistantRunBase {
  id: string;
  createdAt: string;
}

export interface TailorRun extends AssistantRunBase {
  type: "tailor";
  jobDescription: string;
  resumeId: string;
  resumeTitle: string;
}

export interface AtsRun extends AssistantRunBase {
  type: "ats";
  jobDescription: string;
  result: AtsReviewResponse;
}

export interface JobMatchRun extends AssistantRunBase {
  type: "job-match";
  jobDescription: string;
  result: JobMatchResponse;
}

export interface AssistRun extends AssistantRunBase {
  type: "assist";
  conversationId: string;
  instruction: string;
  reply: string;
  status: "accepted" | "rejected";
}

export type AssistantRun = TailorRun | AtsRun | JobMatchRun | AssistRun;

const MAX_ENTRIES = 10;

function storageKey(resumeId: string) {
  return `docforge:assistant-history:${resumeId}`;
}

function readHistory(resumeId: string): AssistantRun[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(resumeId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* Assistant run history is client-only — there is no backend endpoint to
   persist it yet, so it lives in localStorage per resume and is best-effort
   (cleared if the user switches devices or clears storage). */
export function useAssistantHistory(resumeId: string) {
  const [history, setHistory] = React.useState<AssistantRun[]>([]);

  React.useEffect(() => {
    setHistory(readHistory(resumeId));
  }, [resumeId]);

  const addRun = React.useCallback(
    (run: AssistantRun) => {
      setHistory((previous) => {
        const next = [run, ...previous].slice(0, MAX_ENTRIES);
        try {
          window.localStorage.setItem(storageKey(resumeId), JSON.stringify(next));
        } catch {
          // Storage full or unavailable — history just won't persist this run.
        }
        return next;
      });
    },
    [resumeId]
  );

  return { history, addRun };
}
