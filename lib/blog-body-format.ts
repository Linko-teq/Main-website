/**
 * Blog articles can come from the HTML CMS or from Markdown automation drafts.
 * Render Markdown as escaped HTML, leaving existing authored HTML untouched.
 * Avoid a second H1 because the article page already renders the title as H1.
 */
const RICH_HTML = /<(?:p|h[1-6]|div|section|article|figure|figcaption|ul|ol|li|blockquote|table|thead|tbody|tr|th|td|pre|img|br|hr|span|strong|em|a)\b[^>]*>/i;

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function inlineMarkdown(value: string): string {
  const tokens = /\[([^\]\n]+)\]\(([^\s)]+)\)|\*\*([^*\n]+)\*\*|`([^`\n]+)`|\*([^*\n]+)\*/g;
  let output = "";
  let previous = 0;
  for (const match of value.matchAll(tokens)) {
    const index = match.index ?? 0;
    output += escapeHtml(value.slice(previous, index));
    if (match[1] !== undefined && match[2] !== undefined) {
      const href = match[2];
      // Accept absolute HTTP(S), mailto and site-relative URLs only, never scripts.
      const allowed = /^https?:\/\/[^\s"'<>]+$/i.test(href) ||
        /^mailto:[^\s"'<>]+$/i.test(href) ||
        /^\/(?!\/)[^\s"'<>]*$/.test(href);
      output += allowed
        ? `<a href="${escapeHtml(href)}">${escapeHtml(match[1])}</a>`
        : escapeHtml(match[0]);
    } else if (match[3] !== undefined) {
      output += `<strong>${escapeHtml(match[3])}</strong>`;
    } else if (match[4] !== undefined) {
      output += `<code>${escapeHtml(match[4])}</code>`;
    } else {
      output += `<em>${escapeHtml(match[5] || "")}</em>`;
    }
    previous = index + match[0].length;
  }
  return output + escapeHtml(value.slice(previous));
}

export function blogBodyToHtml(body: string): string {
  const source = (body || "").trim();
  if (!source) return "<p></p>";
  if (RICH_HTML.test(source)) {
    return source.replace(/<(\/?)h1(\b[^>]*)>/gi, "<$1h2$2>");
  }

  const result: string[] = [];
  const paragraph: string[] = [];
  const listState: { current: { kind: "ul" | "ol"; items: string[] } | null } = { current: null };

  function flushParagraph(): void {
    if (paragraph.length) result.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph.length = 0;
  }
  function flushList(): void {
    const pending = listState.current;
    if (!pending) return;
    result.push(`<${pending.kind}>${pending.items.map(item => `<li>${inlineMarkdown(item)}</li>`).join("")}</${pending.kind}>`);
    listState.current = null;
  }
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = Math.max(2, heading[1].length);
      result.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      continue;
    }
    const bullet = line.match(/^[-*+]\s+(.+)$/);
    const numbered = line.match(/^\d+\.\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const kind = bullet ? "ul" : "ol";
      if (listState.current?.kind !== kind) flushList();
      if (!listState.current) listState.current = { kind, items: [] };
      listState.current.items.push((bullet || numbered)![1]);
      continue;
    }
    flushList();
    const quote = line.match(/^>\s+(.+)$/);
    if (quote) {
      flushParagraph();
      result.push(`<blockquote><p>${inlineMarkdown(quote[1])}</p></blockquote>`);
      continue;
    }
    paragraph.push(line);
  }
  flushParagraph();
  flushList();
  return result.join("\n");
}
