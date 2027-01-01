// Deterministic checks run on the model's output. The model proposes; this file decides
// what is allowed to be called "confirmed".
import type { Item, ModelItem } from "./types";

const VAGUE = ["modern", "simple", "quickly", "quick", "asap", "soon", "clean", "nice", "professional",
  "user-friendly", "responsive design soon", "fast", "cheap", "affordable", "etc", "some", "a few", "basic", "good-looking", "cool"];

const FILLER = new Set(["a", "an", "the", "and", "or", "it", "be", "is", "should", "must", "very", "look", "looking",
  "make", "build", "need", "we", "i", "to", "as", "possible", "website", "site", "app", "design"]);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Finds a quote in the text, ignoring case, spacing and curly/straight quote differences. */
export function findQuote(text: string, quote: string): [number, number] | null {
  const q = quote.trim().replace(/^["“]+|["”]+$/g, "");
  if (!q) return null;
  const pattern = q.split(/\s+/).map((w) =>
    escape(w).replace(/['’]/g, "['’]").replace(/["“”]/g, '["“”]')).join("\\s+");
  // Whole words only, so "app" cannot be "quoted" from "happy".
  const match = new RegExp(`(?<![\\p{L}\\p{N}])${pattern}(?![\\p{L}\\p{N}])`, "iu").exec(text);
  return match ? [match.index, match.index + match[0].length] : null;
}

export const vagueTermsIn = (text: string) => VAGUE.filter((t) => findQuote(text, t));

function onlyVague(quote: string) {
  if (!vagueTermsIn(quote).length) return false;
  const rest = quote.toLowerCase().match(/[\p{L}\p{N}-]+/gu)?.filter((w) => !VAGUE.includes(w) && !FILLER.has(w)) ?? [];
  return rest.length === 0;
}

const numbers = (s: string): string[] => s.match(/\d+/g) ?? [];

function check(item: ModelItem, sources: string[]): ModelItem {
  const missing: ModelItem = { ...item, status: "missing", text: "Not stated in the request.", quote: "", reason: "" };
  if (item.status === "missing" || !sources.some((s) => findQuote(s, item.quote))) return missing;
  if (item.status === "confirmed") {
    const inQuote = numbers(item.quote);
    const invented = numbers(item.text).some((n) => !inQuote.includes(n));
    if (invented) return { ...item, status: "unclear", reason: "The summary contains a number that the quoted words do not." };
    if (onlyVague(item.quote)) return { ...item, status: "unclear", reason: "The wording is too vague to build from." };
  }
  return item;
}

export function verify(raw: ModelItem[], sources: string[]): Item[] {
  return raw.map((item, n) => ({ ...check(item, sources), id: `i${n}` }));
}

/** On a re-run, items the user edited or added are kept, in the same order. */
export function merge(previous: Item[], next: Item[]): Item[] {
  const key = (i: Item) => `${i.category}|${i.topic.trim().toLowerCase()}`;
  const edited = new Map(previous.filter((i) => i.edited).map((i) => [key(i), i]));
  const nextKeys = new Set(next.map(key));
  const added = [...edited.values()].filter((i) => !nextKeys.has(key(i)));
  // An edited item gives way when a client reply has now confirmed it.
  const pick = (i: Item) => {
    const old = edited.get(key(i));
    return old && (old.status === "confirmed" || i.status !== "confirmed") ? old : i;
  };
  return [...added, ...next.map(pick)].map((i, n) => ({ ...i, id: `i${n}` }));
}
