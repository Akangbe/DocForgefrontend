import * as React from "react";

import {
  ClassicTemplate,
  CompactTemplate,
  ExecutiveTemplate,
  ModernTemplate,
  type TemplateProps,
} from "./designs";
import { DOC } from "./document-styles";
import { parseResume, type ResumeDocument } from "./parse-resume";
import { accentHex, type AccentId, type TemplateId } from "./registry";

const RENDERERS: Record<TemplateId, React.ComponentType<TemplateProps>> = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  executive: ExecutiveTemplate,
  compact: CompactTemplate,
};

/** Parses once per content change and shares the result across previews. */
export function useParsedResume(content: string): ResumeDocument {
  return React.useMemo(() => parseResume(content), [content]);
}

export function ResumeDocumentView({
  doc,
  template,
  accent,
  name,
}: {
  doc: ResumeDocument;
  template: TemplateId;
  accent: AccentId;
  /** Falls back to the résumé title when the Markdown has no H1. */
  name?: string;
}) {
  const Renderer = RENDERERS[template] ?? ModernTemplate;

  const resolved = React.useMemo<ResumeDocument>(
    () => (doc.name ? doc : { ...doc, name: name?.trim() || doc.name }),
    [doc, name]
  );

  if (doc.isEmpty) {
    return (
      <div
        className="flex h-full flex-col items-center justify-center px-12 text-center"
        style={{ minHeight: 420, color: DOC.faint }}
      >
        <p style={{ fontSize: 13, fontWeight: 500, color: DOC.muted }}>
          Nothing to preview yet
        </p>
        <p style={{ marginTop: 6, fontSize: 11, maxWidth: 260, lineHeight: 1.6 }}>
          Start writing in the editor and your résumé will appear here, laid out
          exactly as it will print.
        </p>
      </div>
    );
  }

  return <Renderer doc={resolved} accent={accentHex(accent)} />;
}
