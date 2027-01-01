import type { ReportContent, ReportLine } from "./report-content";
import { report as words } from "./strings";
import { colors } from "./theme";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Makes typed words safe to put on the page, so they show exactly as typed. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => ESCAPES[character]);
}

function row({ label, text }: ReportLine): string {
  return `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(text)}</td></tr>`;
}

export interface ReportPage {
  content: ReportContent;
  /** The family's own questions, exactly as typed. */
  questions: string;
  /** The page edge, in CSS. */
  margin: string;
}

/**
 * The report as a page to print. It uses the phone's own fonts and has no links, pictures or
 * scripts. The security policy blocks anything from loading, as a second guard.
 */
export function reportHtml({ content, questions, margin }: ReportPage): string {
  const lines = questions.trim()
    ? [...content.lines, { label: words.questions, text: questions }]
    : content.lines;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(words.title)}</title>
<style>
@page { size: letter; margin: ${margin}; }
body { margin: 0; color: ${colors.ink}; font: 12px/1.35 -apple-system, Roboto, sans-serif; }
h1 { margin: 0; font-size: 20px; line-height: 1.2; }
p { margin: 2px 0 8px; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 4px 0; border-top: 1px solid ${colors.divider}; text-align: left; vertical-align: top; }
th { width: 28%; padding-right: 12px; font-weight: 600; }
td { white-space: pre-wrap; overflow-wrap: anywhere; }
.note { margin: 0; padding-top: 8px; border-top: 1px solid ${colors.divider}; font-size: 11px; }
</style>
</head>
<body>
<h1>${escapeHtml(content.heading)}</h1>
<p>${escapeHtml(content.range)}</p>
<table>
${lines.map(row).join("\n")}
</table>
<p class="note">${escapeHtml(content.disclaimer)}</p>
</body>
</html>`;
}
