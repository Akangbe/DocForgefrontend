import * as React from "react";

/**
 * A minimal inline Markdown renderer for résumé text: bold, italic, links and
 * code. Deliberately not react-markdown — that wraps every fragment in block
 * elements, which fights the tight typographic control a printed document
 * needs. Résumé bullets never contain block-level Markdown, so this covers
 * the real surface area at a fraction of the output size.
 */

type Token =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "italic"; value: string }
  | { type: "code"; value: string }
  | { type: "link"; value: string; href: string };

/* Longest/most specific patterns first so ** wins over *. */
const PATTERN =
  /(\[[^\]]+\]\([^)]+\))|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*\n]+\*)|(_[^_\n]+_)|(`[^`]+`)/;

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let rest = input;

  while (rest.length > 0) {
    const match = rest.match(PATTERN);
    if (!match || match.index === undefined) {
      tokens.push({ type: "text", value: rest });
      break;
    }

    if (match.index > 0) {
      tokens.push({ type: "text", value: rest.slice(0, match.index) });
    }

    const raw = match[0];

    if (raw.startsWith("[")) {
      const link = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) tokens.push({ type: "link", value: link[1], href: link[2] });
    } else if (raw.startsWith("**") || raw.startsWith("__")) {
      tokens.push({ type: "bold", value: raw.slice(2, -2) });
    } else if (raw.startsWith("`")) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    } else {
      tokens.push({ type: "italic", value: raw.slice(1, -1) });
    }

    rest = rest.slice(match.index + raw.length);
  }

  return tokens;
}

export function Inline({ text }: { text: string }) {
  const tokens = React.useMemo(() => tokenize(text), [text]);

  return (
    <>
      {tokens.map((token, i) => {
        switch (token.type) {
          case "bold":
            return (
              <strong key={i} className="font-semibold">
                {token.value}
              </strong>
            );
          case "italic":
            return (
              <em key={i} className="italic">
                {token.value}
              </em>
            );
          case "code":
            return (
              <code key={i} className="font-mono text-[0.92em]">
                {token.value}
              </code>
            );
          case "link":
            return (
              /* Printed résumés are read on paper as often as on screen, so
                 links stay in the document's own colour and rely on the
                 underline alone. */
              <a
                key={i}
                href={token.href}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-current/40 underline-offset-2"
              >
                {token.value}
              </a>
            );
          default:
            return <React.Fragment key={i}>{token.value}</React.Fragment>;
        }
      })}
    </>
  );
}
