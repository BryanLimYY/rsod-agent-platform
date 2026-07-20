import { marked } from "marked";

export function renderMarkdown(rawText) {
  if (!rawText) return "";
  return marked.parse(rawText);
}
