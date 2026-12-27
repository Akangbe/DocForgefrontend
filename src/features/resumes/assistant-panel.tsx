"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowUpRight,
  Check,
  FileSearch2,
  Loader2,
  MessageCircleQuestion,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownContent } from "@/components/shared/markdown-content";
import {
  useAcceptAssistExchange,
  useAssistResume,
  useAtsReview,
  useJobMatch,
  useTailorResume,
} from "@/features/resumes/hooks";
import {
  atsReviewSchema,
  jobMatchSchema,
  tailorResumeSchema,
  type AtsReviewFormValues,
  type JobMatchFormValues,
  type TailorResumeFormValues,
} from "@/features/resumes/schemas";
import { computeLineDiff, type DiffLine } from "@/features/resumes/diff-lines";
import {
  useAssistantHistory,
  type AssistantRun,
  type AssistRun,
  type TailorRun,
} from "@/features/resumes/use-assistant-history";
import { showApiErrorToast } from "@/lib/error-toast";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/utils/format";
import type { AtsReviewResponse, JobMatchResponse } from "@/types";

type Tool = "tailor" | "ats" | "job-match";

const TOOLS: { id: Tool; label: string; icon: React.ElementType }[] = [
  { id: "tailor", label: "Tailor for a job", icon: Sparkles },
  { id: "ats", label: "ATS review", icon: FileSearch2 },
  { id: "job-match", label: "Job match", icon: Target },
];

const RUN_META: Record<AssistantRun["type"], { label: string; icon: React.ElementType }> = {
  tailor: { label: "Tailored", icon: Sparkles },
  ats: { label: "ATS review", icon: FileSearch2 },
  "job-match": { label: "Job match", icon: Target },
  assist: { label: "Assistant edit", icon: Sparkles },
};

interface Proposal {
  exchangeId: string;
  instruction: string;
  reply: string;
  conversationId: string;
  proposedContent: string;
}

interface AssistantPanelProps {
  resumeId: string;
  content: string;
  onApplyContent: (content: string) => void;
  onClose: () => void;
  className?: string;
}

export function AssistantPanel({
  resumeId,
  content,
  onApplyContent,
  onClose,
  className,
}: AssistantPanelProps) {
  const [activeTool, setActiveTool] = React.useState<Tool | null>(null);
  const [conversationId, setConversationId] = React.useState<string | null>(null);
  const [instruction, setInstruction] = React.useState("");
  const [proposal, setProposal] = React.useState<Proposal | null>(null);
  const { history, addRun } = useAssistantHistory(resumeId);
  const assistResume = useAssistResume(resumeId);
  const acceptExchange = useAcceptAssistExchange(resumeId);

  function toggleTool(tool: Tool) {
    setActiveTool((current) => (current === tool ? null : tool));
  }

  function handleDone(run: AssistantRun) {
    addRun(run);
    setActiveTool(null);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed || assistResume.isPending) return;
    try {
      const result = await assistResume.mutateAsync({ conversationId, instruction: trimmed });
      setConversationId(result.conversationId);
      setProposal({
        exchangeId: result.exchangeId,
        instruction: trimmed,
        reply: result.reply,
        conversationId: result.conversationId,
        proposedContent: result.proposedContent,
      });
      setInstruction("");
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  async function resolveProposal(status: "accepted" | "rejected") {
    if (!proposal) return;
    if (status === "accepted") {
      try {
        const resume = await acceptExchange.mutateAsync(proposal.exchangeId);
        onApplyContent(resume.content ?? proposal.proposedContent);
      } catch (error) {
        showApiErrorToast(error);
        return;
      }
    }
    addRun({
      id: crypto.randomUUID(),
      type: "assist",
      createdAt: new Date().toISOString(),
      conversationId: proposal.conversationId,
      instruction: proposal.instruction,
      reply: proposal.reply,
      status,
    });
    setProposal(null);
  }

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-line px-4">
        <h2 className="flex items-center gap-1.5 text-[0.8125rem] font-semibold tracking-[-0.008em] text-fg">
          <Sparkles className="size-3.5 text-brand" />
          Assistant
        </h2>
        <Button variant="ghost" size="icon-sm" aria-label="Close assistant" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-wrap gap-1.5 border-b border-line p-3">
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              aria-pressed={activeTool === tool.id}
              onClick={() => toggleTool(tool.id)}
              className={cn(
                "focus-ring inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ease-out-quint",
                activeTool === tool.id
                  ? "border-brand/30 bg-brand/10 text-brand"
                  : "border-line bg-surface text-fg-subtle hover:text-fg"
              )}
            >
              <tool.icon className="size-3.5" />
              {tool.label}
            </button>
          ))}
        </div>

        {activeTool && (
          <div className="border-b border-line bg-surface-sunken/40 p-3">
            {activeTool === "tailor" && (
              <TailorComposer
                resumeId={resumeId}
                onDone={handleDone}
                onCancel={() => setActiveTool(null)}
              />
            )}
            {activeTool === "ats" && (
              <AtsComposer
                resumeId={resumeId}
                onDone={handleDone}
                onCancel={() => setActiveTool(null)}
              />
            )}
            {activeTool === "job-match" && (
              <JobMatchComposer
                resumeId={resumeId}
                onDone={handleDone}
                onCancel={() => setActiveTool(null)}
              />
            )}
          </div>
        )}

        {proposal && (
          <div className="border-b border-line p-3">
            <ProposalCard
              proposal={proposal}
              currentContent={content}
              isAccepting={acceptExchange.isPending}
              onAccept={() => resolveProposal("accepted")}
              onReject={() => resolveProposal("rejected")}
            />
          </div>
        )}

        <div className="space-y-3 p-3">
          {history.length === 0 && !activeTool && !proposal && (
            <div className="rounded-lg border border-dashed border-line px-4 py-8 text-center">
              <p className="text-sm font-medium text-fg">Nothing run yet</p>
              <p className="mt-1 text-xs text-fg-subtle">
                Tailor this resume to a job, check its ATS match, or run a full fit
                analysis — results show up here.
              </p>
            </div>
          )}
          {history.map((run) => (
            <RunCard key={run.id} run={run} />
          ))}
        </div>
      </div>

      <div className="shrink-0 border-t border-line p-3">
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 rounded-lg border border-line bg-surface-sunken/40 px-3 py-2 focus-within:border-line-strong"
        >
          <Input
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            disabled={assistResume.isPending || !!proposal}
            placeholder='Try "make this bullet more senior"…'
            aria-label="Instruction for the assistant"
            maxLength={2000}
            className="h-7 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
          />
          <button
            type="submit"
            disabled={assistResume.isPending || !!proposal || !instruction.trim()}
            aria-label="Send"
            className="shrink-0 text-fg-subtle transition-colors duration-150 ease-out-quint hover:text-brand disabled:pointer-events-none disabled:opacity-40"
          >
            {assistResume.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
          </button>
        </form>
        <p className="mt-1.5 px-1 text-[0.6875rem] text-fg-subtle">
          {proposal
            ? "Resolve the proposal above before sending another request."
            : "Every edit is proposed first — nothing changes until you accept it."}
        </p>
      </div>
    </div>
  );
}

interface ComposerProps {
  resumeId: string;
  onDone: (run: AssistantRun) => void;
  onCancel: () => void;
}

function TailorComposer({ resumeId, onDone, onCancel }: ComposerProps) {
  const tailorResume = useTailorResume(resumeId);
  const form = useForm<TailorResumeFormValues>({
    resolver: zodResolver(tailorResumeSchema),
    defaultValues: { title: "", jobDescription: "" },
  });

  async function onSubmit(values: TailorResumeFormValues) {
    try {
      const tailored = await tailorResume.mutateAsync(values);
      onDone({
        id: crypto.randomUUID(),
        type: "tailor",
        createdAt: new Date().toISOString(),
        jobDescription: values.jobDescription,
        resumeId: tailored.id!,
        resumeTitle: tailored.title ?? "Untitled resume",
      });
      form.reset();
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2.5" noValidate>
        <p className="text-xs text-fg-subtle">
          Creates a new resume tailored to the job below — this one stays untouched.
        </p>
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input placeholder="New title (optional)" className="h-8 text-xs" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="jobDescription"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Paste the job description…"
                  className="text-xs"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <ComposerActions
          isPending={tailorResume.isPending}
          onCancel={onCancel}
          submitLabel="Tailor"
        />
      </form>
    </Form>
  );
}

function AtsComposer({ resumeId, onDone, onCancel }: ComposerProps) {
  const atsReview = useAtsReview(resumeId);
  const form = useForm<AtsReviewFormValues>({
    resolver: zodResolver(atsReviewSchema),
    defaultValues: { jobDescription: "" },
  });

  async function onSubmit(values: AtsReviewFormValues) {
    try {
      const result = await atsReview.mutateAsync(values);
      onDone({
        id: crypto.randomUUID(),
        type: "ats",
        createdAt: new Date().toISOString(),
        jobDescription: values.jobDescription,
        result,
      });
      form.reset();
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2.5" noValidate>
        <p className="text-xs text-fg-subtle">
          Score this resume against a job description and see what&apos;s missing.
        </p>
        <FormField
          control={form.control}
          name="jobDescription"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Paste the job description…"
                  className="text-xs"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <ComposerActions
          isPending={atsReview.isPending}
          onCancel={onCancel}
          submitLabel="Run review"
        />
      </form>
    </Form>
  );
}

function JobMatchComposer({ resumeId, onDone, onCancel }: ComposerProps) {
  const jobMatch = useJobMatch(resumeId);
  const form = useForm<JobMatchFormValues>({
    resolver: zodResolver(jobMatchSchema),
    defaultValues: { jobDescription: "" },
  });

  async function onSubmit(values: JobMatchFormValues) {
    try {
      const result = await jobMatch.mutateAsync(values);
      onDone({
        id: crypto.randomUUID(),
        type: "job-match",
        createdAt: new Date().toISOString(),
        jobDescription: values.jobDescription,
        result,
      });
      form.reset();
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2.5" noValidate>
        <p className="text-xs text-fg-subtle">
          Full fit analysis: score, skill gaps, resume fixes, salary, and interview prep.
        </p>
        <FormField
          control={form.control}
          name="jobDescription"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Paste the job description…"
                  className="text-xs"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <ComposerActions
          isPending={jobMatch.isPending}
          onCancel={onCancel}
          submitLabel="Run analysis"
        />
      </form>
    </Form>
  );
}

function ComposerActions({
  isPending,
  onCancel,
  submitLabel,
}: {
  isPending: boolean;
  onCancel: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
        Cancel
      </Button>
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending && <Loader2 className="size-3.5 animate-spin" />}
        {submitLabel}
      </Button>
    </div>
  );
}

function RunCard({ run }: { run: AssistantRun }) {
  const meta = RUN_META[run.type];
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-fg">
          <meta.icon className="size-3.5 text-fg-subtle" />
          {meta.label}
        </span>
        <span className="text-[0.6875rem] text-fg-subtle">
          {formatRelativeTime(run.createdAt)}
        </span>
      </div>
      {run.type === "tailor" && <TailorResult run={run} />}
      {run.type === "ats" && <AtsResult result={run.result} />}
      {run.type === "job-match" && <JobMatchResult result={run.result} />}
      {run.type === "assist" && <AssistResult run={run} />}
    </div>
  );
}

function AssistResult({ run }: { run: AssistRun }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs text-fg-subtle">
        <span className="font-medium text-fg">You: </span>
        {run.instruction}
      </p>
      <p className="text-xs text-fg-subtle">{run.reply}</p>
      <Badge variant={run.status === "accepted" ? "success" : "muted"}>
        {run.status === "accepted" ? "Applied" : "Discarded"}
      </Badge>
    </div>
  );
}

function ProposalCard({
  proposal,
  currentContent,
  isAccepting,
  onAccept,
  onReject,
}: {
  proposal: Proposal;
  currentContent: string;
  isAccepting: boolean;
  onAccept: () => void;
  onReject: () => void;
}) {
  const lines = React.useMemo(
    () => computeLineDiff(currentContent, proposal.proposedContent),
    [currentContent, proposal.proposedContent]
  );

  return (
    <div className="rounded-lg border border-brand/30 bg-brand/5 p-3">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-fg">
        <Sparkles className="size-3.5 text-brand" />
        Proposed change
      </div>
      <p className="mb-2.5 text-xs text-fg-subtle">{proposal.reply}</p>
      <DiffView lines={lines} />
      <div className="mt-2.5 flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onReject} disabled={isAccepting}>
          <X className="size-3.5" />
          Reject
        </Button>
        <Button size="sm" onClick={onAccept} disabled={isAccepting}>
          {isAccepting ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Check className="size-3.5" />
          )}
          Accept
        </Button>
      </div>
    </div>
  );
}

function DiffView({ lines }: { lines: DiffLine[] }) {
  return (
    <div className="max-h-64 overflow-y-auto rounded-lg border border-line bg-surface p-2 font-mono text-[0.6875rem] leading-relaxed">
      {lines.map((line, index) => {
        if (line.type === "collapsed") {
          return (
            <div key={index} className="px-2 py-1 text-center text-fg-subtle">
              ⋯ {line.count} unchanged lines
            </div>
          );
        }
        return (
          <div
            key={index}
            className={cn(
              "whitespace-pre-wrap px-2",
              line.type === "add" && "bg-success/10 text-success",
              line.type === "remove" && "bg-destructive/10 text-destructive line-through",
              line.type === "context" && "text-fg-subtle"
            )}
          >
            {line.type === "add" ? "+ " : line.type === "remove" ? "- " : "  "}
            {line.text || " "}
          </div>
        );
      })}
    </div>
  );
}

function TailorResult({ run }: { run: TailorRun }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="min-w-0 truncate text-xs text-fg-subtle">
        Created <span className="font-medium text-fg">{run.resumeTitle}</span>
      </p>
      <Button asChild variant="outline" size="sm" className="h-7 shrink-0 px-2 text-xs">
        <Link href={`/resumes/${run.resumeId}`}>
          Open
          <ArrowUpRight className="size-3" />
        </Link>
      </Button>
    </div>
  );
}

function AtsResult({ result }: { result: AtsReviewResponse }) {
  return (
    <div className="space-y-3">
      <ScoreLine label="ATS match score" score={result.score ?? 0} />
      <KeywordGroup label="Matched keywords" variant="success" items={result.matchedKeywords} />
      <KeywordGroup
        label="Missing keywords"
        variant="destructive"
        items={result.missingKeywords}
      />
      {result.suggestions && (
        <p className="text-xs whitespace-pre-line text-fg-subtle">{result.suggestions}</p>
      )}
    </div>
  );
}

function JobMatchResult({ result }: { result: JobMatchResponse }) {
  return (
    <div className="space-y-3">
      <ScoreLine label="Match score" score={result.matchScore ?? 0} />
      <KeywordGroup
        label="Missing keywords"
        variant="destructive"
        items={result.missingKeywords}
      />
      <KeywordGroup label="Skill gaps" variant="warning" items={result.missingSkills} />
      {result.resumeImprovements && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-fg-subtle">Suggested improvements</p>
          <div className="rounded-lg border border-line bg-surface-sunken/40 p-2.5">
            <MarkdownContent content={result.resumeImprovements} className="text-xs" />
          </div>
        </div>
      )}
      {result.salaryEstimate && (
        <div className="rounded-lg border border-line bg-surface-sunken/40 p-2.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-fg-subtle">
            <TrendingUp className="size-3.5" />
            Estimated salary range
          </p>
          <p className="mt-1 text-sm font-semibold text-fg">{result.salaryEstimate.range}</p>
          {result.salaryEstimate.note && (
            <p className="mt-1 text-[0.6875rem] text-fg-subtle">{result.salaryEstimate.note}</p>
          )}
        </div>
      )}
      {!!result.interviewQuestions?.length && (
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-fg-subtle">
            <MessageCircleQuestion className="size-3.5" />
            Likely interview questions
          </p>
          <ul className="space-y-1.5">
            {result.interviewQuestions.map((question, index) => (
              <li
                key={index}
                className="rounded-lg border border-line bg-surface-sunken/40 p-2.5 text-xs text-fg"
              >
                {question}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ScoreLine({ label, score }: { label: string; score: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-fg-subtle">{label}</span>
        <span
          className={cn(
            "text-sm font-semibold tabular",
            score >= 70 ? "text-success" : score >= 40 ? "text-warning" : "text-destructive"
          )}
        >
          {score}
        </span>
      </div>
      <Progress value={score} className="h-1.5" />
    </div>
  );
}

function KeywordGroup({
  label,
  variant,
  items,
}: {
  label: string;
  variant: "success" | "destructive" | "warning";
  items?: string[];
}) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-fg-subtle">{label}</p>
      <div className="flex flex-wrap gap-1">
        {items.map((item) => (
          <Badge key={item} variant={variant}>
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}
