import type { Product, Thread } from "./types";

/** Distinct products appearing in a thread, in order of first appearance. */
export function threadProductIds(thread: Thread): string[] {
  const seen = new Set<string>();
  for (const f of thread.frames) for (const a of f.annotations) seen.add(a.productId);
  return [...seen];
}

/** Returns the curation-rule violations for a thread (empty when it's valid). */
export function curationProblems(t: Thread, products: Record<string, Product>): string[] {
  const problems: string[] = [];
  const n = threadProductIds(t).length;
  const [min, max] = t.format === "minimal" ? [1, 2] : [3, 7];
  if (n < min || n > max) problems.push(`has ${n} products; ${t.format} threads need ${min}–${max}`);
  if (!t.curatorNote.trim()) problems.push("is missing a curator note");
  for (const f of t.frames)
    for (const a of f.annotations)
      if (!products[a.productId]) problems.push(`references unknown product "${a.productId}"`);
  return problems;
}

/** Throws on any curation-rule violation. */
export function validateThread(t: Thread, products: Record<string, Product>): void {
  const problems = curationProblems(t, products);
  if (problems.length) throw new Error(`Thread "${t.slug}" ${problems.join("; ")}.`);
}
