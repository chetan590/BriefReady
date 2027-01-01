import type { Answer } from "./feasibility";
import { CATEGORIES, CATEGORY_LABELS, type Analysis, type Item } from "./types";

const open = (items: Item[]) => items.filter((i) => i.status !== "confirmed");

// Short headings for the feasibility questions, in the same order as QUESTIONS.
const FEASIBILITY_LABELS = ["Budget", "Payment scheme", "Third-party costs", "Extra features and changes", "Deadline", "Launch priorities", "Materials"];

export function toBrief({ title, items }: Analysis, answers?: Answer[]) {
  const sections = CATEGORIES.map((c) => {
    const lines = items.filter((i) => i.category === c)
      // Unresolved guesses never read as facts.
      .map((i) => `- ${i.topic}: ${i.status === "confirmed" ? i.text : "To be confirmed"}`);
    return `## ${CATEGORY_LABELS[c]}\n${lines.join("\n") || "- To be confirmed"}`;
  });
  if (answers) {
    const lines = FEASIBILITY_LABELS.map((label, i) => `- ${label}: ${answers[i]?.answered ? answers[i].answer : "To be confirmed"}`);
    sections.unshift(`## Feasibility\n${lines.join("\n")}`);
  }
  return `# ${title}\n\n${sections.join("\n\n")}\n`;
}

export const BRIEF_SUBJECT = "A few questions about your website";

export function toEmail({ items }: Analysis) {
  const asked = open(items).filter((i) => i.question.trim());
  if (!asked.length) return "Nothing is left to ask.";
  let n = 0;
  const sections = CATEGORIES.flatMap((c) => {
    const lines = asked.filter((i) => i.category === c).map((i) => `${++n}. ${i.question}`);
    return lines.length ? [`${CATEGORY_LABELS[c]}\n${lines.join("\n")}`] : [];
  });
  return `Hi,\n\nThanks for the details so far. To finish planning your website, could you help me with these?\n\n${sections.join("\n\n")}\n\nThank you,`;
}
