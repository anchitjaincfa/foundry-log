import { describe, expect, it } from "vitest";
import { canPublish, confidenceState, createManualDraft, extractedFieldSchema, isPublished, markPublished, publicationTarget, sourceRegionSchema } from "./domain";
import { regions, reviewFields } from "./data";

describe("confidence trust boundaries", () => {
  it.each([
    [0.649, false, "required"],
    [0.65, false, "needs-review"],
    [0.89, false, "needs-review"],
    [0.9, false, "machine-accepted"],
    [0.99, true, "needs-review"],
    [null, false, "required"],
  ] as const)("maps %s critical=%s to %s", (value, critical, expected) => {
    expect(confidenceState(value, critical)).toBe(expected);
  });
});

describe("publish gate", () => {
  it("rejects an empty record", () => {
    expect(canPublish([])).toBe(false);
  });

  it("requires a human decision for every field", () => {
    expect(canPublish([
      { id:"1", key:"symptom", label:"Symptom", raw:"noise", normalized:"Noise", confidence:.95, state:"machine-accepted", critical:false, regionId:"r1" }
    ])).toBe(false);
    expect(canPublish([
      { id:"1", key:"symptom", label:"Symptom", raw:"noise", normalized:"Noise", confidence:.95, state:"human-verified", critical:false, regionId:"r1" }
    ])).toBe(true);
  });

  it("accepts explicit illegible and not-present decisions", () => {
    expect(canPublish([
      { id:"1", key:"technician", label:"Technician", raw:"?", normalized:"", confidence:.2, state:"illegible", critical:true, regionId:"r1" },
      { id:"2", key:"part", label:"Part", raw:"", normalized:"", confidence:null, state:"not-present", critical:true, regionId:null },
    ])).toBe(true);
  });
});

describe("source evidence schemas", () => {
  it("rejects out-of-range normalized regions", () => {
    expect(sourceRegionSchema.safeParse({ id:"r", pageId:"p", bbox:[0.1,0.2,0.4,0.3] }).success).toBe(true);
    expect(sourceRegionSchema.safeParse({ id:"r", pageId:"p", bbox:[-0.1,0.2,0.4,0.3] }).success).toBe(false);
  });

  it("creates unknown uploads as unscored required fields", () => {
    const fields = createManualDraft(reviewFields);
    expect(fields).toHaveLength(reviewFields.length);
    expect(fields.every(field => field.confidence === null && field.state === "required" && field.regionId === null && field.normalized === "")).toBe(true);
    expect(extractedFieldSchema.safeParse(fields[0]).success).toBe(true);
  });

  it("keeps fixture states aligned with trust rules", () => {
    for (const field of reviewFields) {
      expect(field.state).toBe(confidenceState(field.confidence, field.critical));
    }
  });

  it("links every fixture field to an existing source region", () => {
    const ids = new Set(regions.map(region => region.id));
    expect(reviewFields.length).toBeGreaterThan(0);
    expect(reviewFields.every(field => field.regionId !== null && ids.has(field.regionId))).toBe(true);
  });

  it("rejects regions that extend past page bounds", () => {
    expect(sourceRegionSchema.safeParse({ id:"r", pageId:"p", bbox:[0.8,0.2,0.4,0.3] }).success).toBe(false);
  });
});


describe("publication state isolation", () => {
  it("publishing a manual draft does not publish the fixture", () => {
    const state = markPublished({ fixture: false, manual: false }, "manual");
    expect(state).toEqual({ fixture: false, manual: true });
  });

  it("publishing the fixture does not publish a manual draft", () => {
    const state = markPublished({ fixture: false, manual: false }, "fixture");
    expect(state).toEqual({ fixture: true, manual: false });
  });
});


describe("publication wiring", () => {
  it("chooses manual only when an unknown upload is active", () => {
    expect(publicationTarget(true)).toBe("manual");
    expect(publicationTarget(false)).toBe("fixture");
  });
  it("reads published state for the active record type only", () => {
    expect(isPublished({ fixture: false, manual: true }, true)).toBe(true);
    expect(isPublished({ fixture: false, manual: true }, false)).toBe(false);
    expect(isPublished({ fixture: true, manual: false }, false)).toBe(true);
    expect(isPublished({ fixture: true, manual: false }, true)).toBe(false);
  });
});
