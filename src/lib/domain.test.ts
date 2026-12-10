import { describe, expect, it } from "vitest";
import { canPublish, confidenceState, extractedFieldSchema, sourceRegionSchema } from "./domain";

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

  it("allows unknown uploads only as unscored required fields", () => {
    const field = { id:"u1", key:"symptom", label:"Symptom", raw:"", normalized:"", confidence:null, state:"required", critical:false, regionId:null };
    expect(extractedFieldSchema.parse(field)).toEqual(field);
    expect(field.confidence).toBeNull();
    expect(field.state).toBe("required");
  });
});
