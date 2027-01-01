import { z } from "zod";

export const CATEGORIES = ["goals", "audience", "design", "structure", "functionality", "content", "technical", "security"] as const;
export const STATUSES = ["confirmed", "unclear", "missing"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  goals: "Goals",
  audience: "Audience",
  design: "Design",
  structure: "Pages and navigation",
  functionality: "Functionality",
  content: "Content",
  technical: "Technical",
  security: "Security and legal",
};

export const ModelItem = z.object({
  category: z.enum(CATEGORIES),
  status: z.enum(STATUSES),
  topic: z.string(),
  text: z.string(),
  quote: z.string().default(""),
  reason: z.string().default(""),
  question: z.string().default(""),
  priority: z.number().int().min(1).max(3).catch(2),
});
export const ModelOutput = z.object({
  title: z.string(),
  answers: z.array(z.object({
    number: z.number(),
    status: z.enum(STATUSES),
    answer: z.string().default(""),
    quote: z.string().default(""),
    reason: z.string().default(""),
  })),
  vague: z.array(z.object({
    category: z.enum(CATEGORIES),
    phrase: z.string(),
    question: z.string(),
    meaning: z.string().default(""),
    explainedBy: z.string().default(""),
  })).default([]),
});
export type ModelItem = z.infer<typeof ModelItem>;

export type Item = ModelItem & { id: string; edited?: boolean };
export type Analysis = { title: string; items: Item[] };

export const MAX_CHARS = 8000;
export const AnalyzeBody = z.object({
  sources: z.array(z.string().trim().min(1).max(MAX_CHARS)).min(1).max(8),
  sessionId: z.string().uuid().optional(),
});
