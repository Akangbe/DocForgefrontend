"use client";

import * as React from "react";
import { Loader2, Target } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateCareerTarget } from "@/features/profile/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import type {
  CareerStage,
  Industry,
  NyscStatus,
  ProfileResponse,
  TargetMarket,
  UpdateCareerTargetRequest,
} from "@/types";

/* Labels mirror the backend enums (profile/CareerStage.java etc.). The API
   sends and accepts the enum names only, so the wording lives here. */
const CAREER_STAGES: Record<CareerStage, string> = {
  STUDENT: "Student",
  RECENT_GRADUATE: "Recent graduate",
  EARLY_CAREER: "Early career (up to 3 years)",
  MID_CAREER: "Mid career (3 to 10 years)",
  SENIOR: "Senior (10+ years)",
  CAREER_SWITCHER: "Changing career",
};

const TARGET_MARKETS: Record<TargetMarket, string> = {
  NIGERIA: "Nigeria",
  AFRICA: "Elsewhere in Africa",
  UK: "United Kingdom",
  EUROPE: "Europe",
  US: "United States",
  CANADA: "Canada",
  MIDDLE_EAST: "Middle East",
  REMOTE_GLOBAL: "Remote / global",
};

const INDUSTRIES: Record<Industry, string> = {
  TECHNOLOGY: "Technology",
  BANKING_FINANCE: "Banking and finance",
  CONSULTING_PROFESSIONAL_SERVICES: "Consulting and professional services",
  OIL_GAS_ENERGY: "Oil, gas and energy",
  TELECOMMUNICATIONS: "Telecommunications",
  HEALTHCARE: "Healthcare",
  EDUCATION: "Education",
  GOVERNMENT_PUBLIC_SECTOR: "Government and public sector",
  NGO_DEVELOPMENT: "NGO and international development",
  MANUFACTURING_FMCG: "Manufacturing and FMCG",
  MEDIA_CREATIVE: "Media and creative",
  LEGAL: "Legal",
  ENGINEERING_CONSTRUCTION: "Engineering and construction",
  LOGISTICS_SUPPLY_CHAIN: "Logistics and supply chain",
  AGRICULTURE: "Agriculture",
  HOSPITALITY_RETAIL: "Hospitality and retail",
  OTHER: "Other",
};

const NYSC_STATUSES: Record<NyscStatus, string> = {
  NOT_APPLICABLE: "Not applicable",
  AWAITING_MOBILISATION: "Awaiting mobilisation",
  SERVING: "Currently serving",
  COMPLETED: "Completed",
  EXEMPTED: "Exempted",
};

/* Radix Select can't hold an empty string, so "not set" gets a sentinel. */
const UNSET = "__unset__";

type Draft = {
  careerStage: string;
  targetMarket: string;
  industry: string;
  nyscStatus: string;
};

function toDraft(profile: ProfileResponse): Draft {
  return {
    careerStage: profile.careerStage ?? UNSET,
    targetMarket: profile.targetMarket ?? UNSET,
    industry: profile.industry ?? UNSET,
    nyscStatus: profile.nyscStatus ?? UNSET,
  };
}

function orNull<T extends string>(value: string): T | undefined {
  return value === UNSET ? undefined : (value as T);
}

/**
 * Career target: who the user is and where they're applying.
 *
 * Every generator reads these (resume, tailor, cover letter, SOP), so a
 * Nigerian graduate targeting UK roles gets UK conventions and a banking
 * applicant gets banking keywords. All four fields are optional; the API
 * replaces them together, so the form always sends the full set.
 */
export function CareerTargetForm({ profile }: { profile: ProfileResponse }) {
  const update = useUpdateCareerTarget();
  const [draft, setDraft] = React.useState<Draft>(() => toDraft(profile));

  // Pick up changes made elsewhere (e.g. after a refetch) when not editing.
  const saved = React.useMemo(() => toDraft(profile), [profile]);
  const isDirty = (Object.keys(draft) as (keyof Draft)[]).some((k) => draft[k] !== saved[k]);

  async function save() {
    const payload: UpdateCareerTargetRequest = {
      careerStage: orNull<CareerStage>(draft.careerStage),
      targetMarket: orNull<TargetMarket>(draft.targetMarket),
      industry: orNull<Industry>(draft.industry),
      nyscStatus: orNull<NyscStatus>(draft.nyscStatus),
    };
    try {
      await update.mutateAsync(payload);
      toast.success("Career target saved");
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  const showNysc = draft.targetMarket === "NIGERIA" || draft.nyscStatus !== UNSET;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="size-4 text-fg-subtle" aria-hidden />
          Career target
        </CardTitle>
        <CardDescription>
          Tells the AI where you are in your career and where you&apos;re applying, so your
          documents follow the right conventions and keywords.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <TargetSelect
            id="careerStage"
            label="Career stage"
            value={draft.careerStage}
            options={CAREER_STAGES}
            onChange={(v) => setDraft({ ...draft, careerStage: v })}
          />
          <TargetSelect
            id="targetMarket"
            label="Where you're applying"
            value={draft.targetMarket}
            options={TARGET_MARKETS}
            onChange={(v) => setDraft({ ...draft, targetMarket: v })}
          />
          <TargetSelect
            id="industry"
            label="Industry"
            value={draft.industry}
            options={INDUSTRIES}
            onChange={(v) => setDraft({ ...draft, industry: v })}
          />
          {showNysc && (
            <TargetSelect
              id="nyscStatus"
              label="NYSC status"
              value={draft.nyscStatus}
              options={NYSC_STATUSES}
              onChange={(v) => setDraft({ ...draft, nyscStatus: v })}
            />
          )}
        </div>

        <div className="flex justify-end gap-2">
          {isDirty && (
            <Button
              variant="ghost"
              onClick={() => setDraft(saved)}
              disabled={update.isPending}
            >
              Discard
            </Button>
          )}
          <Button onClick={save} disabled={!isDirty || update.isPending}>
            {update.isPending && <Loader2 className="size-4 animate-spin" />}
            Save target
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function TargetSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Not set" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={UNSET}>Not set</SelectItem>
          {Object.entries(options).map(([key, text]) => (
            <SelectItem key={key} value={key}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
