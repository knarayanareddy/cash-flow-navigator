import { describe, expect, test } from "bun:test";
import { NarrativeInputSchema, StakeholdersInputSchema } from "./aiSchemas";

const base = {
  scenarioName: "Base",
  levers: { newHires: 2, creditLineOn: false, fxShift: 4.5 },
  kpis: {
    endYearCash: 100000,
    lowestCashMonth: "Feb 2025",
    lowestCashValue: 10000,
    totalInflow: 200000,
    totalOutflow: 180000,
    netCashFlow: 20000,
    monthsNegative: 0,
  },
  results: [{ month: "Jan 2025", cumulativeCash: 50000 }],
};

describe("AI input schemas", () => {
  test("accepts bounded narrative and stakeholder payloads", () => {
    expect(NarrativeInputSchema.parse(base).scenarioName).toBe("Base");
    expect(StakeholdersInputSchema.parse(base).scenarioName).toBe("Base");
  });

  test("rejects nested objects and oversized arrays in levers/results", () => {
    expect(() =>
      NarrativeInputSchema.parse({ ...base, levers: { nested: { bad: true } } }),
    ).toThrow();
    expect(() =>
      NarrativeInputSchema.parse({ ...base, results: new Array(61).fill({}) }),
    ).toThrow();
    expect(() =>
      StakeholdersInputSchema.parse({ ...base, narrative: { summary: "x".repeat(4001) } }),
    ).toThrow();
  });

  test("rejects non-finite numbers and oversized strings", () => {
    expect(() =>
      NarrativeInputSchema.parse({ ...base, kpis: { ...base.kpis, endYearCash: Infinity } }),
    ).toThrow();
    expect(() =>
      StakeholdersInputSchema.parse({ ...base, scenarioName: "x".repeat(201) }),
    ).toThrow();
  });
});
