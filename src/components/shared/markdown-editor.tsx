"use client";

import { Eye, Pencil } from "lucide-react";

import { MarkdownContent } from "@/components/shared/markdown-content";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  className?: string;
  textareaClassName?: string;
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder,
  maxLength,
  rows = 20,
  className,
  textareaClassName,
}: MarkdownEditorProps) {
  return (
    <Tabs defaultValue="edit" className={cn("no-print gap-3", className)}>
      <TabsList className="w-fit">
        <TabsTrigger value="edit">
          <Pencil className="size-3.5" />
          Edit
        </TabsTrigger>
        <TabsTrigger value="preview">
          <Eye className="size-3.5" />
          Preview
        </TabsTrigger>
      </TabsList>
      <TabsContent value="edit">
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={rows}
          className={cn(
            "resize-y border-none px-0 font-mono text-sm leading-relaxed shadow-none focus-visible:ring-0",
            textareaClassName
          )}
        />
      </TabsContent>
      <TabsContent value="preview">
        {value.trim() ? (
          <MarkdownContent content={value} className="min-h-40" />
        ) : (
          <p className="min-h-40 text-sm text-muted-foreground">Nothing to preview yet.</p>
        )}
      </TabsContent>
    </Tabs>
  );
}
