import { z } from "zod";

export const criticalFields = ["machine", "serviceDate", "partNumber", "technician"] as const;
export type CriticalField = (typeof criticalFields)[number];
export type FieldState = "machine-accepted" | "needs-review" | "required" | "human-verified" | "illegible" | "not-present";

export const sourceRegionSchema = z.object({
  id: z.string(),
  pageId: z.string(),
  bbox: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1), z.number().min(0).max(1)]).refine(([x,y,w,h]) => x + w <= 1 && y + h <= 1, "region must fit inside the page"),
});

export const extractedFieldSchema = z.object({
  id: z.string(),
  key: z.string(),
  label: z.string(),
  raw: z.string(),
  normalized: z.string(),
  confidence: z.number().min(0).max(1).nullable(),
  state: z.enum(["machine-accepted", "needs-review", "required", "human-verified", "illegible", "not-present"]),
  critical: z.boolean(),
  regionId: z.string().nullable(),
});

export const auditEventSchema = z.object({
  id: z.string(),
  actor: z.string(),
  action: z.string(),
  before: z.string().optional(),
  after: z.string().optional(),
  reason: z.string().optional(),
  timestamp: z.string(),
});

export type SourceRegion = z.infer<typeof sourceRegionSchema>;
export type ExtractedField = z.infer<typeof extractedFieldSchema>;
export type AuditEvent = z.infer<typeof auditEventSchema>;

export function confidenceState(confidence: number | null, critical = false): FieldState {
  if (confidence === null || confidence < 0.65) return "required";
  if (critical || confidence < 0.9) return "needs-review";
  return "machine-accepted";
}

export function confidenceLabel(field: ExtractedField) {
  if (field.state === "human-verified") return "Human verified";
  if (field.state === "illegible") return "Marked illegible";
  if (field.state === "not-present") return "Not on page";
  if (field.state === "machine-accepted") return "High confidence · verify before publish";
  if (field.state === "needs-review") return "Needs a second set of eyes";
  return field.confidence === null ? "Not read from this file" : "Review required";
}

export function canPublish(fields: ExtractedField[]) {
  return fields.length > 0 && fields.every((field) => field.state === "human-verified" || field.state === "illegible" || field.state === "not-present");
}

export function createManualDraft(fields: ExtractedField[]): ExtractedField[] {
  return fields.map((field) => ({
    ...field,
    raw: "",
    normalized: "",
    confidence: null,
    state: "required",
    regionId: null,
  }));
}


export type PublicationState = { fixture: boolean; manual: boolean };
export function markPublished(state: PublicationState, target: keyof PublicationState): PublicationState {
  return { ...state, [target]: true };
}


export function publicationTarget(hasUnknownUpload: boolean): keyof PublicationState {
  return hasUnknownUpload ? "manual" : "fixture";
}
export function isPublished(state: PublicationState, hasUnknownUpload: boolean): boolean {
  return state[publicationTarget(hasUnknownUpload)];
}
