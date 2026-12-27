// Builds the public HTML pages for the backend admin from docs/release/legal (decision 0132).
// Usage: npm run legal:build
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SOURCE_DIR = join(ROOT, "docs/release/legal");
const OUTPUT_DIR = join(ROOT, "docs/backend-handoff/legal-pages");

const PAGES = [
  { key: "privacy_policy", source: "privacy-policy" },
  { key: "terms_of_use", source: "terms-of-use" },
  { key: "delete_account", source: "delete-account" },
];

const LANGUAGES = {
  ru: {
    suffix: "",
    other: { lang: "en", label: "English" },
    draft: "Черновик. Документ ещё не вступил в силу, выделенные места будут заполнены.",
    policyAddress: "[АДРЕС ПОЛИТИКИ]",
    deletionAddress: "[АДРЕС СТРАНИЦЫ УДАЛЕНИЯ]",
    deletionLink: "удаления аккаунта",
  },
  en: {
    suffix: "_en",
    other: { lang: "ru", label: "Русский" },
    draft: "Draft. This document is not in effect yet; the highlighted parts will be filled in.",
    policyAddress: "[POLICY ADDRESS]",
    deletionAddress: "[DELETION PAGE ADDRESS]",
    deletionLink: "the account deletion page",
  },
};

const PLACEHOLDER = /\[[A-ZА-ЯЁ][A-ZА-ЯЁ :,-]+\]/g;

const STYLE = `
:root { color-scheme: light dark; --bg: #fff; --text: #102534; --muted: #536878; --line: #d5e2e9; --link: #0a6f8a; --mark: #ffe9a8; }
@media (prefers-color-scheme: dark) { :root { --bg: #0d202d; --text: #f2f8fb; --muted: #91a8b8; --line: #294252; --link: #6fd8ee; --mark: #6b5310; } }
body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.55 -apple-system, "Segoe UI", Roboto, sans-serif; }
main { max-width: 44rem; margin: 0 auto; padding: 1.5rem 1rem 3rem; overflow-wrap: anywhere; }
h1 { font-size: 1.7rem; line-height: 1.2; }
h2 { font-size: 1.2rem; margin-top: 2rem; }
a { color: var(--link); }
nav { text-align: right; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: .5rem; border: 1px solid var(--line); text-align: left; vertical-align: top; }
mark { background: var(--mark); color: inherit; }
.draft { padding: .75rem 1rem; border: 1px solid var(--line); background: var(--mark); }
@media (max-width: 36rem) { thead { display: none; } tr { display: block; margin-bottom: .75rem; border: 1px solid var(--line); } td { display: block; border: 0; padding: .35rem .75rem; } td:first-child { font-weight: 600; } td + td { color: var(--muted); } }
`.trim();

const escapeHtml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const linkTo = (key, lang, label) => `<a href="?type=${key}&amp;lang=${lang}">${label}</a>`;

const inlineOf = (text, lang) => {
  const { policyAddress, deletionAddress, deletionLink } = LANGUAGES[lang];
  return escapeHtml(text)
    .replaceAll(deletionAddress, linkTo("delete_account", lang, deletionLink))
    .replace(/\[([^\]]+)\]\((\[[^\]]+\]|[^)]+)\)/g, (_, label, address) =>
      address === policyAddress
        ? linkTo("privacy_policy", lang, label)
        : `<a href="${address}">${label}</a>`,
    )
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(PLACEHOLDER, "<mark>$&</mark>")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]*\w/g, '<a href="mailto:$&">$&</a>');
};

const tableOf = (lines, lang) => {
  const rows = lines.map((line) => line.slice(1, -1).split("|"));
  const row = (cells, tag) =>
    `<tr>${cells.map((cell) => `<${tag}>${inlineOf(cell.trim(), lang)}</${tag}>`).join("")}</tr>`;
  const body = rows.slice(2).map((cells) => row(cells, "td"));
  return `<table>\n<thead>${row(rows[0], "th")}</thead>\n<tbody>\n${body.join("\n")}\n</tbody>\n</table>`;
};

const listOf = (lines, tag, marker, lang) =>
  `<${tag}>\n${lines.map((line) => `<li>${inlineOf(line.replace(marker, ""), lang)}</li>`).join("\n")}\n</${tag}>`;

const blockOf = (block, lang) => {
  const lines = block.split("\n");
  const [first] = lines;
  const heading = /^(#{1,3}) (.+)$/.exec(first);
  if (heading !== null) {
    const level = heading[1].length;
    return `<h${level}>${inlineOf(heading[2], lang)}</h${level}>`;
  }
  if (first.startsWith("|")) return tableOf(lines, lang);
  if (first.startsWith("- ")) return listOf(lines, "ul", /^- /, lang);
  if (/^\d+\. /.test(first)) return listOf(lines, "ol", /^\d+\. /, lang);
  return `<p>${lines.map((line) => inlineOf(line, lang)).join("<br>\n")}</p>`;
};

const pageOf = (key, markdown, lang) => {
  const { draft, other } = LANGUAGES[lang];
  const blocks = markdown.trim().split(/\n{2,}/);
  const title = escapeHtml(blocks[0].replace(/^# /, ""));
  const body = blocks.map((block) => blockOf(block, lang)).join("\n");
  const isDraft = body.includes("<mark>");
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${STYLE}
</style>
</head>
<body>
<main>
<nav>${linkTo(key, other.lang, other.label)}</nav>
${isDraft ? `<p class="draft">${draft}</p>\n` : ""}${body}
</main>
</body>
</html>
`;
  return { html, isDraft };
};

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const { key, source } of PAGES) {
  for (const [lang, { suffix }] of Object.entries(LANGUAGES)) {
    const markdown = readFileSync(join(SOURCE_DIR, `${source}.${lang}.md`), "utf8");
    const { html, isDraft } = pageOf(key, markdown, lang);
    writeFileSync(join(OUTPUT_DIR, `${key}${suffix}.html`), html);
    process.stdout.write(`${key}${suffix}.html${isDraft ? " (draft)" : ""}\n`);
  }
}
