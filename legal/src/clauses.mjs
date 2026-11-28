/**
 * The agreement's 25 clauses, in order, both languages in the same entry.
 *
 * One array holds both versions, so a clause cannot exist in English and not in Chinese,
 * and the numbering is generated rather than typed — which is the fix for the parity
 * review's worst finding: 25 English clauses facing 20 Chinese ones with no mapping, so
 * every clause citation pointed somewhere different depending on which document you held.
 *
 * Rules for editing a clause body:
 *
 *   • No digits. Every amount, percentage and duration comes from `T` in ./terms.mjs.
 *     The build fails on a money or duration literal in prose. The unit word stays in the
 *     prose, because "days" and "天" are language; the number is a term.
 *   • No typed cross-references. Write `{{ref:9}}` and it renders as "clause 9" or
 *     "第九条" from the same source; `{{self}}` is this clause.
 *   • Both languages or neither. A term that belongs in one belongs in both — see
 *     ./RESOLUTIONS.md for how each of the 45 divergences was decided.
 *
 * Split across two files only because of how they were drafted; they concatenate into one
 * list and the split has no meaning in the rendered document.
 */

import part1 from "./clauses-01-13.mjs";
import part2 from "./clauses-14-25.mjs";

export default [...part1, ...part2];
