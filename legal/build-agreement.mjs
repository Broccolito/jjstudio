/**
 * Renders both language versions of the photography agreement from one source, and
 * refuses to render anything if they have come apart.
 *
 *   node legal/build-agreement.mjs          render Markdown, run the parity lint
 *   node legal/build-agreement.mjs --docs   also rebuild the .docx and .pdf via pandoc
 *
 * The lint is the point of this script, not the rendering. It enforces the three
 * properties that stop the two versions drifting again:
 *
 *   1. Structural parity. One array holds both languages, so a clause cannot exist in one
 *      and not the other, and the numbering is generated rather than typed. The 45-finding
 *      parity review's last and worst item was that 25 English clauses faced 20 Chinese
 *      ones with no mapping, so every clause citation pointed somewhere different depending
 *      on which document you held.
 *
 *   2. No numbers in prose. Every amount, percentage and duration comes from
 *      legal/src/terms.mjs. A money or duration literal typed into a clause body fails the
 *      build, because that is exactly how the retainer cap ended up in one language only.
 *
 *   3. No typed cross-references. `{{ref:9}}` renders as "clause 9" or "第九条" from the
 *      same source, so a renumber cannot leave a dangling citation.
 *
 * Passing the lint means the two documents say the same thing about money. It does not mean
 * the Chinese prose is a faithful rendering of the English — that needs a human, and a
 * licensed California attorney still has to review both.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { T, OWNER_DECISIONS } from "./src/terms.mjs";
import clauses from "./src/clauses.mjs";
import front from "./src/front.mjs";
import back from "./src/back.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const LOCALES = ["en", "zh"];

// ---------------------------------------------------------------------------
// Clause references. Chinese legal drafting numbers clauses 第一条, 第二条 … so the
// reference has to be rendered, not typed, or a renumber silently breaks it.
// ---------------------------------------------------------------------------
const HAN = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十",
  "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
  "二十一", "二十二", "二十三", "二十四", "二十五", "二十六", "二十七", "二十八"];

const han = (n) => {
  if (!HAN[n]) throw new Error(`no Chinese numeral for clause ${n} — extend HAN in build-agreement.mjs`);
  return HAN[n];
};

// English clause references are lowercase mid-sentence and capitalised at the start of
// one. Chinese has no such distinction, so 第N条 is the same either way. Without the
// capitalised form a drafter has to reword every sentence that would naturally open with
// a reference, which is the renderer dictating prose.
const clauseLabel = (n, locale, caps = false) =>
  locale === "zh" ? `第${han(n)}条` : `${caps ? "C" : "c"}lause ${n}`;
const clauseHeading = (n, locale, title) =>
  locale === "zh" ? `## 第${han(n)}条　${title}` : `## ${n}. ${title}`;

/** Resolve {{ref:N}} and {{self}} inside a rendered body. */
function resolveRefs(text, locale, selfNumber, errs, where) {
  return text
    // A function, not a string: computing the label eagerly would call it with 0 for the
    // front and back matter, which have no clause number and usually no {{self}} either.
    .replace(/\{\{self\}\}/g, () => {
      if (!selfNumber) { errs.push(`${where}: {{self}} used outside a clause`); return "this clause"; }
      return clauseLabel(selfNumber, locale);
    })
    .replace(/\{\{(r|R)ef:(\d+)\}\}/g, (_m, r, d) => {
      const n = Number(d);
      if (n < 1 || n > clauses.length) {
        errs.push(`${where}: {{${r}ef:${n}}} points at a clause that does not exist (there are ${clauses.length})`);
        return `clause ${n}`;
      }
      return clauseLabel(n, locale, r === "R");
    })
    .replace(/\{\{(\w+[^}]*)\}\}/g, (m) => {
      errs.push(`${where}: unresolved placeholder ${m}`);
      return m;
    });
}

// ---------------------------------------------------------------------------
// The lint. Literals that must come from terms.mjs instead.
//
// This reads the clause files as TEXT, not the rendered output, and strips every
// `${...}` before looking. That distinction is the whole trick: a correctly
// interpolated cap renders as "$250" and would fail a check run on the output,
// while a hand-typed "$250" is indistinguishable from it once rendered. Only the
// source can tell them apart.
//
// Prose is allowed to say "one free move" or "一次" in words — a spelled-out small
// number is language, not a term. What is banned is digits, because a digit in a
// clause body is a term someone typed twice.
// ---------------------------------------------------------------------------
const BANNED = [
  { re: /\$\s?\d/g, what: "a money literal" },
  { re: /\d+\s?%/g, what: "a percentage literal" },
  { re: /\b\d+\s*(?:days?|hours?|minutes?|months?|weeks?|miles?)\b/gi, what: "a duration or distance literal" },
  { re: /\d+\s*(?:天|小时|分钟|个月|周|英里)/g, what: "a duration or distance literal" },
];

/**
 * Lines where a digit is the text rather than a term: form blanks on the booking page,
 * payment-log rows, tick-boxes, statute citations.
 */
const LITERAL_OK = [
  /_{4,}/,            // a form blank — "within ______ miles of ______"
  /^\s*\|/,           // a table row, which is a form, not prose
  /^\s*☐/,            // a tick-box line
  /§\s?\d/,           // a statute citation: §1671(d), §1632
  /Civil Code|Civ\. Code|加州民法|民法/,
];

/** Everything the lint must ignore: interpolations, comments, import lines, keys. */
function lintableSource(src) {
  return src
    .replace(/\$\{[^{}]*\}/g, "\u0000")        // interpolated terms — the correct form
    .replace(/\/\*[\s\S]*?\*\//g, "")           // block comments
    .replace(/^\s*\/\/.*$/gm, "")               // line comments
    .replace(/^\s*import .*$/gm, "");           // import lines
}

function lintSourceFile(relPath, errs) {
  const abs = join(HERE, relPath);
  if (!existsSync(abs)) { errs.push(`${relPath} is missing`); return; }
  const lines = lintableSource(readFileSync(abs, "utf8")).split("\n");
  lines.forEach((raw, i) => {
    if (LITERAL_OK.some((re) => re.test(raw))) return;
    for (const { re, what } of BANNED) {
      const hits = raw.match(re);
      if (hits) {
        errs.push(
          `${relPath}:${i + 1}: ${what} typed into the prose — ${hits.map((h) => JSON.stringify(h.trim())).join(", ")}. ` +
          `Define it in legal/src/terms.mjs and interpolate it, so both languages cannot read different values.`
        );
      }
    }
  });
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------
const errs = [];

if (!Array.isArray(clauses) || clauses.length === 0) {
  errs.push("legal/src/clauses.mjs exported no clauses");
}

const seen = new Set();
clauses.forEach((c, i) => {
  const n = i + 1;
  if (!c.id) errs.push(`clause ${n} has no id`);
  if (seen.has(c.id)) errs.push(`clause id "${c.id}" is used twice`);
  seen.add(c.id);
  for (const locale of LOCALES) {
    const part = c[locale];
    if (!part) { errs.push(`clause ${n} (${c.id}) is missing its ${locale} version`); continue; }
    if (!part.title || !String(part.title).trim()) errs.push(`clause ${n} (${c.id}) has an empty ${locale} title`);
    if (!part.body || !String(part.body).trim()) errs.push(`clause ${n} (${c.id}) has an empty ${locale} body`);
  }
});

// A clause that takes the client's initials must take them in both languages, or the
// most-contested term carries an acknowledgement in one document and not the other —
// which is what happened to the cancellation clause.
clauses.forEach((c, i) => {
  if (c.initials && !c.en) errs.push(`clause ${i + 1} (${c.id}) asks for initials but has no English version`);
});

const rendered = {};
for (const locale of LOCALES) {
  const out = [];
  out.push(resolveRefs(front[locale].trim(), locale, 0, errs, `front matter [${locale}]`), "", "---", "");
  clauses.forEach((c, i) => {
    const n = i + 1;
    const part = c[locale];
    if (!part) return;
    const where = `clause ${n} (${c.id}) [${locale}]`;
    out.push(clauseHeading(n, locale, resolveRefs(String(part.title), locale, n, errs, where)));
    out.push("");
    out.push(resolveRefs(String(part.body).trim(), locale, n, errs, where));
    out.push("");
  });
  out.push("---", "");
  out.push(resolveRefs(back[locale].trim(), locale, 0, errs, `back matter [${locale}]`));
  out.push("");

  rendered[locale] = out.join("\n").replace(/\n{4,}/g, "\n\n\n") + "\n";
}

for (const f of ["src/clauses-01-13.mjs", "src/clauses-14-25.mjs", "src/front.mjs", "src/back.mjs"]) {
  lintSourceFile(f, errs);
}

if (errs.length) {
  console.error(`\nAgreement build failed — ${errs.length} problem${errs.length === 1 ? "" : "s"}:\n`);
  for (const e of errs) console.error("  • " + e);
  console.error("");
  process.exit(1);
}

const decisionsDoc =
  "# Still Jake's call\n\n" +
  "Generated from `legal/src/terms.mjs` by `legal/build-agreement.mjs`. Edit it there.\n\n" +
  "The agreement renders and reads correctly as it stands — each of these is a value Jake\n" +
  "may want different, not a blank in the text.\n\n" +
  OWNER_DECISIONS.map((d, i) => `${i + 1}. ${d}`).join("\n") + "\n";

const outputs = [
  ...LOCALES.map((l) => [`photography-agreement-${l}.md`, rendered[l]]),
  ["OWNER-DECISIONS.md", decisionsDoc],
];

// --check renders and lints but writes nothing, and fails if what is committed differs
// from what the source produces. CI runs this mode: passing the lint is worth little if
// the .md files on main were rendered from an older version of the terms.
if (process.argv.includes("--check")) {
  const stale = [];
  for (const [name, want] of outputs) {
    const path = join(HERE, name);
    if (!existsSync(path)) { stale.push(`${name} has not been rendered`); continue; }
    if (readFileSync(path, "utf8") !== want) stale.push(`${name} is out of date`);
  }
  if (stale.length) {
    console.error("\nThe committed documents do not match the source:\n");
    for (const s of stale) console.error("  • " + s);
    console.error("\nRun `node legal/build-agreement.mjs --docs` and commit the result.\n");
    process.exit(1);
  }
  console.log(`  ${clauses.length} clauses, both languages, committed documents match the source`);
} else {
  mkdirSync(join(HERE, "src"), { recursive: true });
  for (const [name, text] of outputs) writeFileSync(join(HERE, name), text);
  for (const locale of LOCALES) {
    // Chinese does not put spaces between words, so a whitespace word count reports a
    // tenth of the real length and makes the two versions look wildly different sizes.
    const text = rendered[locale];
    const size = locale === "zh"
      ? `~${(text.match(/[一-鿿]/g) || []).length} Han characters`
      : `~${text.split(/\s+/).length} words`;
    console.log(`  ${locale}: ${clauses.length} clauses, ${text.split("\n").length} lines, ${size}`);
  }
  console.log(`  OWNER-DECISIONS.md: ${OWNER_DECISIONS.length} items`);
}

// ---------------------------------------------------------------------------
// Word and PDF. Pandoc with a CJK-capable engine for the Chinese version.
// ---------------------------------------------------------------------------
if (process.argv.includes("--docs")) {
  const FONT = { en: "Times New Roman", zh: "Songti SC" };
  for (const locale of LOCALES) {
    const md = join(HERE, `photography-agreement-${locale}.md`);
    const docx = join(HERE, `photography-agreement-${locale}.docx`);
    try {
      execFileSync("pandoc", [md, "-o", docx, "--standalone"], { stdio: "inherit" });
      console.log(`  ${locale}: docx`);
    } catch (e) {
      console.error(`  ${locale}: docx FAILED — ${e.message}`);
      process.exitCode = 1;
    }
    const pdf = join(HERE, `photography-agreement-${locale}.pdf`);
    const tried = [];
    for (const engine of ["xelatex", "weasyprint", "wkhtmltopdf"]) {
      try {
        const args = [md, "-o", pdf, "--standalone", `--pdf-engine=${engine}`];
        if (engine === "xelatex") {
          args.push("-V", `mainfont=${FONT[locale]}`, "-V", "geometry:margin=1in");
          if (locale === "zh") args.push("-V", `CJKmainfont=${FONT.zh}`);
        }
        execFileSync("pandoc", args, { stdio: "pipe" });
        console.log(`  ${locale}: pdf via ${engine}`);
        break;
      } catch (e) {
        tried.push(engine);
      }
    }
    if (tried.length === 3) {
      console.error(`  ${locale}: pdf FAILED — tried ${tried.join(", ")}. Install one, or convert the .docx by hand.`);
      process.exitCode = 1;
    }
  }
  // soffice is the fallback for a .docx that pandoc produced but no PDF engine could
  // typeset — it reads the .docx we just wrote, so the two stay consistent.
  for (const locale of LOCALES) {
    const pdf = join(HERE, `photography-agreement-${locale}.pdf`);
    if (existsSync(pdf)) continue;
    try {
      execFileSync("soffice", ["--headless", "--convert-to", "pdf", "--outdir", HERE,
        join(HERE, `photography-agreement-${locale}.docx`)], { stdio: "pipe" });
      console.log(`  ${locale}: pdf via soffice`);
    } catch {
      console.error(`  ${locale}: pdf still missing`);
    }
  }
}

console.log("\nParity lint passed. This checks that the two versions share one set of numbers.");
console.log("It does not check that the Chinese prose says what the English prose says, and it");
console.log("is not a substitute for review by a licensed California attorney.\n");
