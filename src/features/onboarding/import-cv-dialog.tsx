"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardPaste,
  FileUp,
  Loader2,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ChipInput } from "@/components/shared/chip-input";
import {
  useImportApply,
  useImportPreviewFile,
  useImportPreviewText,
  useProfile,
} from "@/features/profile/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import { cn } from "@/lib/utils";
import type {
  ProfileImportPreviewResponse,
  ProfileResponse,
  RedFlagResponse,
  UpdateProfileRequest,
} from "@/types";

/* Limits mirror the backend: 5 MB multipart cap, 30k chars of pasted text,
   and the @Size constraints on the profile request records. */
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MIN_TEXT = 40;
const MAX_TEXT = 30_000;

type Step = "source" | "review";
type Source = "file" | "text";

type ExperienceRow = {
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
  include: boolean;
};

type EducationRow = {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  description?: string;
  include: boolean;
};

type BasicsKey = keyof UpdateProfileRequest;
type BasicsDraft = Partial<Record<BasicsKey, string>>;

const BASICS_FIELDS: { key: BasicsKey; label: string; max: number; url?: boolean }[] = [
  { key: "headline", label: "Headline", max: 150 },
  { key: "phone", label: "Phone", max: 30 },
  { key: "location", label: "Location", max: 150 },
  { key: "linkedinUrl", label: "LinkedIn", max: 255, url: true },
  { key: "githubUrl", label: "GitHub", max: 255, url: true },
  { key: "websiteUrl", label: "Website", max: 255, url: true },
  { key: "summary", label: "Summary", max: 2000 },
];

/**
 * CV import, backed by the API.
 *
 * Upload a PDF or paste text; the backend extracts a structured profile with
 * AI and runs the red-flag checks (date of birth, marital status, photo).
 *
 * Rules the flow does not bend on:
 *
 *  1. Nothing commits without review. Preview persists nothing; the user
 *     edits or unticks rows, then one apply call saves everything in a single
 *     transaction, so a failed import never leaves half a profile behind.
 *  2. An import adds, it never clobbers. Profile details the user already
 *     filled in are kept; only blank ones are offered for filling. Roles and
 *     education are appended; duplicate skills are skipped by the API.
 *  3. Required fields are enforced here, so a row missing a job title,
 *     company or start date is highlighted instead of being rejected later.
 */
export function ImportCvDialog({
  open,
  onOpenChange,
  profile: profileProp,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile?: ProfileResponse;
}) {
  const { data: profileQuery } = useProfile();
  const profile = profileQuery ?? profileProp;

  const [step, setStep] = React.useState<Step>("source");
  const [source, setSource] = React.useState<Source>("file");
  const [file, setFile] = React.useState<File | null>(null);
  const [text, setText] = React.useState("");

  const [redFlags, setRedFlags] = React.useState<RedFlagResponse[]>([]);
  const [basics, setBasics] = React.useState<BasicsDraft>({});
  const [experiences, setExperiences] = React.useState<ExperienceRow[]>([]);
  const [educations, setEducations] = React.useState<EducationRow[]>([]);
  const [skills, setSkills] = React.useState<string[]>([]);

  const previewFile = useImportPreviewFile();
  const previewText = useImportPreviewText();
  const apply = useImportApply();

  const isReading = previewFile.isPending || previewText.isPending;
  const isSaving = apply.isPending;
  const busy = isReading || isSaving;

  function reset() {
    setStep("source");
    setFile(null);
    setText("");
    setRedFlags([]);
    setBasics({});
    setExperiences([]);
    setEducations([]);
    setSkills([]);
  }

  function handleOpenChange(next: boolean) {
    if (busy) return;
    if (!next) reset();
    onOpenChange(next);
  }

  function loadPreview(result: ProfileImportPreviewResponse) {
    const exps = (result.experiences ?? []).map<ExperienceRow>((e) => ({
      company: e.company ?? "",
      title: e.title ?? "",
      location: e.location ?? undefined,
      startDate: e.startDate ?? "",
      endDate: e.endDate ?? undefined,
      isCurrent: !e.endDate,
      description: e.description ?? undefined,
      include: true,
    }));
    const edus = (result.educations ?? []).map<EducationRow>((e) => ({
      institution: e.institution ?? "",
      degree: e.degree ?? "",
      fieldOfStudy: e.fieldOfStudy ?? undefined,
      startDate: e.startDate ?? "",
      endDate: e.endDate ?? undefined,
      grade: e.grade ?? undefined,
      description: e.description ?? undefined,
      include: true,
    }));
    const skillNames = (result.skills ?? [])
      .map((s) => (s.name ?? "").trim())
      .filter(Boolean);

    // Only offer basics the profile doesn't already have.
    const draft: BasicsDraft = {};
    for (const { key } of BASICS_FIELDS) {
      const imported = result.basics?.[key]?.trim();
      if (imported && !profile?.[key]) draft[key] = imported;
    }

    const found = exps.length + edus.length + skillNames.length + Object.keys(draft).length;
    if (found === 0) {
      toast.error("We couldn't find anything to import in that CV");
      return;
    }

    setRedFlags(result.redFlags ?? []);
    setBasics(draft);
    setExperiences(exps);
    setEducations(edus);
    setSkills(skillNames);
    setStep("review");
  }

  async function handleRead() {
    try {
      const result =
        source === "file" && file
          ? await previewFile.mutateAsync(file)
          : await previewText.mutateAsync(text.trim());
      loadPreview(result);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  const blockingIssues = React.useMemo(() => {
    const issues: string[] = [];
    experiences.forEach((e, i) => {
      if (!e.include) return;
      if (!e.title.trim() || !e.company.trim() || !e.startDate) {
        issues.push(`Role ${i + 1} is missing a required field`);
      }
    });
    educations.forEach((e, i) => {
      if (!e.include) return;
      if (!e.degree.trim() || !e.institution.trim() || !e.startDate) {
        issues.push(`Education ${i + 1} is missing a required field`);
      }
    });
    return issues;
  }, [experiences, educations]);

  async function handleCommit() {
    if (blockingIssues.length > 0) return;

    /* The API replaces all profile details at once, so send the existing
       values alongside the newly filled blanks — otherwise fields the user
       already had would be wiped. Skip basics entirely when nothing new. */
    const filled = BASICS_FIELDS.filter(({ key }) => basics[key]?.trim());
    let basicsPayload: UpdateProfileRequest | undefined;
    if (filled.length > 0) {
      basicsPayload = {};
      for (const { key, max, url } of BASICS_FIELDS) {
        const existing = profile?.[key];
        const value = existing || basics[key]?.trim();
        if (value) basicsPayload[key] = clamp(url ? withScheme(value) : value, max);
      }
    }

    try {
      await apply.mutateAsync({
        basics: basicsPayload,
        experiences: experiences
          .filter((e) => e.include)
          .map((e) => ({
            company: clamp(e.company.trim(), 150),
            title: clamp(e.title.trim(), 150),
            location: e.location?.trim() ? clamp(e.location.trim(), 150) : undefined,
            startDate: e.startDate,
            endDate: e.isCurrent ? undefined : e.endDate || undefined,
            description: e.description ? clamp(e.description, 2000) : undefined,
          })),
        educations: educations
          .filter((e) => e.include)
          .map((e) => ({
            institution: clamp(e.institution.trim(), 200),
            degree: clamp(e.degree.trim(), 150),
            fieldOfStudy: e.fieldOfStudy?.trim() ? clamp(e.fieldOfStudy.trim(), 150) : undefined,
            startDate: e.startDate,
            endDate: e.endDate || undefined,
            grade: e.grade?.trim() ? clamp(e.grade.trim(), 50) : undefined,
            description: e.description ? clamp(e.description, 2000) : undefined,
          })),
        skills: skills.map((name) => ({ name: clamp(name.trim(), 80) })),
      });
      toast.success("Profile imported");
      reset();
      onOpenChange(false);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  const canRead =
    source === "file"
      ? file !== null
      : text.trim().length >= MIN_TEXT && text.length <= MAX_TEXT;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {step === "source" ? "Import from your CV" : "Check what we found"}
          </DialogTitle>
          <DialogDescription>
            {step === "source"
              ? "Upload your CV or paste its text, and we'll fill in your profile. Nothing is saved until you review it."
              : "Edit anything that looks wrong, untick anything you don't want, then save."}
          </DialogDescription>
        </DialogHeader>

        {step === "source" ? (
          <SourceStep
            source={source}
            onSource={setSource}
            file={file}
            onFile={setFile}
            text={text}
            onText={setText}
            disabled={isReading}
          />
        ) : (
          <ReviewStep
            redFlags={redFlags}
            basics={basics}
            onBasics={setBasics}
            experiences={experiences}
            educations={educations}
            skills={skills}
            onExperiences={setExperiences}
            onEducations={setEducations}
            onSkills={setSkills}
            blockingIssues={blockingIssues}
          />
        )}

        <DialogFooter className="gap-2 sm:justify-between">
          {step === "review" ? (
            <Button
              variant="ghost"
              onClick={() => setStep("source")}
              disabled={isSaving}
              className="sm:mr-auto"
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
          ) : (
            <span className="hidden sm:block" />
          )}

          <div className="flex items-center gap-2">
            {isReading && (
              <span className="text-xs text-fg-subtle">
                Reading your CV… this can take up to 30 seconds
              </span>
            )}
            {step === "source" ? (
              <Button onClick={handleRead} disabled={!canRead || isReading}>
                {isReading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
                Continue
              </Button>
            ) : (
              <Button onClick={handleCommit} disabled={isSaving || blockingIssues.length > 0}>
                {isSaving && <Loader2 className="size-4 animate-spin" />}
                Add to my profile
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ----------------------------------------------------------------- step 1 */

function SourceStep({
  source,
  onSource,
  file,
  onFile,
  text,
  onText,
  disabled,
}: {
  source: Source;
  onSource: (source: Source) => void;
  file: File | null;
  onFile: (file: File | null) => void;
  text: string;
  onText: (value: string) => void;
  disabled: boolean;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);

  function pick(candidate: File | undefined | null) {
    if (!candidate) return;
    if (candidate.type !== "application/pdf") {
      toast.error("Please choose a PDF file. For Word documents, paste the text instead.");
      return;
    }
    if (candidate.size > MAX_FILE_BYTES) {
      toast.error("That file is over 5 MB. Try exporting a smaller PDF, or paste the text.");
      return;
    }
    onFile(candidate);
  }

  return (
    <Tabs value={source} onValueChange={(v) => onSource(v as Source)} className="space-y-3">
      <TabsList>
        <TabsTrigger value="file" disabled={disabled}>
          <FileUp className="size-4" />
          Upload PDF
        </TabsTrigger>
        <TabsTrigger value="text" disabled={disabled}>
          <ClipboardPaste className="size-4" />
          Paste text
        </TabsTrigger>
      </TabsList>

      <TabsContent value="file" className="space-y-3">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {file ? (
          <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3.5">
            <FileUp className="size-5 shrink-0 text-fg-subtle" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-fg">{file.name}</p>
              <p className="text-xs text-fg-subtle">{(file.size / 1024).toFixed(0)} KB</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onFile(null)}
              disabled={disabled}
              aria-label="Remove file"
            >
              <X className="size-4" />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files?.[0]);
            }}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center transition-colors",
              dragging ? "border-primary bg-primary/5" : "border-line hover:bg-surface-sunken/60"
            )}
          >
            <FileUp className="size-6 text-fg-subtle" aria-hidden />
            <span className="text-sm font-medium text-fg">
              Drop your CV here, or click to choose
            </span>
            <span className="text-xs text-fg-subtle">PDF, up to 5 MB</span>
          </button>
        )}
        <p className="text-xs text-fg-subtle">
          Scanned CVs (photos of paper) can&apos;t be read. Paste the text instead.
        </p>
      </TabsContent>

      <TabsContent value="text" className="space-y-3">
        <div className="flex items-start gap-3 rounded-lg border border-line bg-surface-sunken/60 p-3.5">
          <ClipboardPaste className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden />
          <div className="text-[0.8125rem] leading-relaxed text-fg-muted">
            Open your CV, select everything (
            <kbd className="rounded border border-line bg-surface px-1 text-[0.6875rem]">Ctrl</kbd>+
            <kbd className="rounded border border-line bg-surface px-1 text-[0.6875rem]">A</kbd>),
            copy, and paste it below. Works with Word, Google Docs and LinkedIn.
          </div>
        </div>
        <Textarea
          value={text}
          onChange={(e) => onText(e.target.value)}
          rows={14}
          disabled={disabled}
          aria-label="Paste your CV"
          placeholder={"Paste your CV here…\n\nJane Doe\nProduct Manager | jane@example.com | Lagos\n\nEXPERIENCE\nProduct Manager\nNorthwind\nJan 2021 - Present\n- Led the payments roadmap"}
          className="max-h-80 resize-y overflow-y-auto font-mono text-[0.8125rem] leading-relaxed"
        />
        {text.length > MAX_TEXT && (
          <p className="text-xs text-destructive">
            That&apos;s over {MAX_TEXT.toLocaleString()} characters. Trim it down a little.
          </p>
        )}
      </TabsContent>
    </Tabs>
  );
}

/* ----------------------------------------------------------------- step 2 */

function ReviewStep({
  redFlags,
  basics,
  onBasics,
  experiences,
  educations,
  skills,
  onExperiences,
  onEducations,
  onSkills,
  blockingIssues,
}: {
  redFlags: RedFlagResponse[];
  basics: BasicsDraft;
  onBasics: (draft: BasicsDraft) => void;
  experiences: ExperienceRow[];
  educations: EducationRow[];
  skills: string[];
  onExperiences: (rows: ExperienceRow[]) => void;
  onEducations: (rows: EducationRow[]) => void;
  onSkills: (values: string[]) => void;
  blockingIssues: string[];
}) {
  const patchExperience = (index: number, patch: Partial<ExperienceRow>) =>
    onExperiences(experiences.map((e, i) => (i === index ? { ...e, ...patch } : e)));

  const patchEducation = (index: number, patch: Partial<EducationRow>) =>
    onEducations(educations.map((e, i) => (i === index ? { ...e, ...patch } : e)));

  const basicsFields = BASICS_FIELDS.filter(({ key }) => basics[key] !== undefined);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-sunken/60 px-3.5 py-3">
        <Check className="size-4 shrink-0 text-success" aria-hidden />
        <p className="text-[0.8125rem] text-fg">
          Found{" "}
          <strong className="font-semibold">
            {experiences.length} role{experiences.length === 1 ? "" : "s"}
          </strong>
          ,{" "}
          <strong className="font-semibold">
            {educations.length} education entr{educations.length === 1 ? "y" : "ies"}
          </strong>{" "}
          and{" "}
          <strong className="font-semibold">
            {skills.length} skill{skills.length === 1 ? "" : "s"}
          </strong>
          .
        </p>
      </div>

      {redFlags.length > 0 && (
        <div className="rounded-lg border border-warning/40 bg-warning/8 px-3.5 py-3">
          <div className="mb-1.5 flex items-center gap-2">
            <ShieldAlert className="size-4 shrink-0 text-warning" aria-hidden />
            <p className="text-[0.8125rem] font-medium text-fg">
              Consider removing this from your CV
            </p>
          </div>
          <ul className="space-y-1 pl-6">
            {redFlags.map((flag) => (
              <li key={flag.type} className="list-disc text-xs text-fg-muted">
                {flag.message}
              </li>
            ))}
          </ul>
          <p className="mt-2 pl-6 text-xs text-fg-subtle">
            Your DocForge profile never includes these, but the CV you send elsewhere might.
          </p>
        </div>
      )}

      {blockingIssues.length > 0 && (
        <div className="rounded-lg border border-destructive/25 bg-destructive/8 px-3.5 py-3">
          <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-destructive">
            <AlertTriangle className="size-4 shrink-0" aria-hidden />
            Fill the highlighted fields, or untick those entries to skip them.
          </p>
        </div>
      )}

      {basicsFields.length > 0 && (
        <section>
          <SectionLabel>Profile details</SectionLabel>
          <p className="mt-1.5 text-xs text-fg-subtle">
            Only details your profile doesn&apos;t have yet. Clear a field to skip it.
          </p>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            {basicsFields.map(({ key, label }) =>
              key === "summary" ? (
                <div key={key} className="sm:col-span-2">
                  <Label className="mb-1 text-xs text-fg-muted">{label}</Label>
                  <Textarea
                    value={basics[key] ?? ""}
                    onChange={(e) => onBasics({ ...basics, [key]: e.target.value })}
                    rows={4}
                    className="text-[0.8125rem]"
                  />
                </div>
              ) : (
                <Field
                  key={key}
                  label={label}
                  value={basics[key] ?? ""}
                  onChange={(v) => onBasics({ ...basics, [key]: v })}
                />
              )
            )}
          </div>
        </section>
      )}

      {experiences.length > 0 && (
        <section>
          <SectionLabel>Work experience</SectionLabel>
          <div className="mt-2.5 space-y-2.5">
            {experiences.map((e, i) => (
              <RowShell
                key={i}
                include={e.include}
                onToggle={(include) => patchExperience(i, { include })}
              >
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Field
                    label="Job title"
                    required
                    value={e.title}
                    onChange={(v) => patchExperience(i, { title: v })}
                  />
                  <Field
                    label="Company"
                    required
                    value={e.company}
                    onChange={(v) => patchExperience(i, { company: v })}
                  />
                  <Field
                    label="Start"
                    required
                    type="month"
                    value={toMonth(e.startDate)}
                    onChange={(v) => patchExperience(i, { startDate: fromMonth(v) })}
                  />
                  <div>
                    <Field
                      label="End"
                      type="month"
                      disabled={e.isCurrent}
                      value={toMonth(e.endDate)}
                      onChange={(v) => patchExperience(i, { endDate: fromMonth(v) })}
                    />
                    <label className="mt-1.5 flex items-center gap-2 text-xs text-fg-muted">
                      <Checkbox
                        checked={e.isCurrent}
                        onCheckedChange={(checked) =>
                          patchExperience(i, {
                            isCurrent: checked === true,
                            endDate: checked === true ? undefined : e.endDate,
                          })
                        }
                      />
                      I work here now
                    </label>
                  </div>
                  {/* The bullets are what every generated resume is built from,
                      so they're shown for checking, not carried along unseen. */}
                  <div className="sm:col-span-2">
                    <Label className="mb-1 text-xs text-fg-muted">What you did</Label>
                    <Textarea
                      value={e.description ?? ""}
                      onChange={(ev) => patchExperience(i, { description: ev.target.value })}
                      rows={4}
                      placeholder="• What you built, led or improved, with numbers where you have them"
                      className="max-h-60 overflow-y-auto text-[0.8125rem] leading-relaxed"
                    />
                    {(e.description?.length ?? 0) > 2000 && (
                      <p className="mt-1 text-xs text-warning">
                        {e.description!.length.toLocaleString()} / 2,000 characters. Anything past
                        2,000 is cut when you save.
                      </p>
                    )}
                  </div>
                </div>
              </RowShell>
            ))}
          </div>
        </section>
      )}

      {educations.length > 0 && (
        <section>
          <SectionLabel>Education</SectionLabel>
          <div className="mt-2.5 space-y-2.5">
            {educations.map((e, i) => (
              <RowShell
                key={i}
                include={e.include}
                onToggle={(include) => patchEducation(i, { include })}
              >
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Field
                    label="Qualification"
                    required
                    value={e.degree}
                    onChange={(v) => patchEducation(i, { degree: v })}
                  />
                  <Field
                    label="Institution"
                    required
                    value={e.institution}
                    onChange={(v) => patchEducation(i, { institution: v })}
                  />
                  <Field
                    label="Start"
                    required
                    type="month"
                    value={toMonth(e.startDate)}
                    onChange={(v) => patchEducation(i, { startDate: fromMonth(v) })}
                  />
                  <Field
                    label="End"
                    type="month"
                    value={toMonth(e.endDate)}
                    onChange={(v) => patchEducation(i, { endDate: fromMonth(v) })}
                  />
                </div>
              </RowShell>
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionLabel>Skills</SectionLabel>
        <div className="mt-2.5">
          <ChipInput
            values={skills}
            onAdd={(added) => onSkills([...skills, ...added])}
            onRemove={(_, index) => onSkills(skills.filter((_, i) => i !== index))}
            aria-label="Skills to import"
            placeholder="Add a skill…"
          />
        </div>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- pieces */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <h3 className="eyebrow text-fg-subtle">{children}</h3>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}

function RowShell({
  include,
  onToggle,
  children,
}: {
  include: boolean;
  onToggle: (include: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-line bg-surface p-3.5 transition-opacity",
        !include && "opacity-50"
      )}
    >
      <div className="mb-3 flex items-center gap-2">
        <Checkbox
          checked={include}
          onCheckedChange={(checked) => onToggle(checked === true)}
          aria-label="Include this entry"
        />
        <span className="text-xs text-fg-muted">Include</span>
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  type = "text",
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
  disabled?: boolean;
}) {
  const missing = required && !value.trim();
  return (
    <div>
      <Label className="mb-1 text-xs text-fg-muted">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <Input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={missing || undefined}
        className={cn("h-8", missing && "border-destructive")}
      />
    </div>
  );
}

/* The API stores full dates; the UI only ever asks for month and year,
   because nobody remembers the day they started a job. */
function toMonth(iso?: string): string {
  return iso ? iso.slice(0, 7) : "";
}

function fromMonth(month: string): string {
  return month ? `${month}-01` : "";
}

function clamp(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}

/* The API validates URLs strictly; CVs often write "linkedin.com/in/jane". */
function withScheme(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

/* ------------------------------------------------------------ entry point */

export function ImportCvButton({
  profile,
  variant = "default",
  size = "lg",
  className,
  label = "Import from CV",
}: {
  profile?: ProfileResponse;
  variant?: "default" | "outline";
  size?: "sm" | "lg" | "xl";
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setOpen(true)}>
        <Sparkles className="size-4" />
        {label}
      </Button>
      <ImportCvDialog open={open} onOpenChange={setOpen} profile={profile} />
    </>
  );
}
