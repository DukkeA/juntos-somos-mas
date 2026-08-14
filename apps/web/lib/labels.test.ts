import { describe, expect, it } from "vitest";
import { labelFor, relativeDate } from "./labels";

describe("labels", () => {
  it("traduce tipos de publicación", () =>
    expect(labelFor("COLLECTION_CENTER")).toBe("Centro de acopio"));
  it("formatea actividad reciente", () =>
    expect(relativeDate(new Date().toISOString())).toMatch(/ahora|segundo/));
});
