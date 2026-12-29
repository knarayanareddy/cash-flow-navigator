import { z } from "zod";

const FiniteNumber = z.number().finite();
const ShortString = (max: number) => z.string().max(max);
const Primitive = z.union([FiniteNumber, ShortString(200), z.boolean(), z.null()]);

const LeversSchema = z
  .record(ShortString(60), Primitive)
  .refine((value) => Object.keys(value).length <= 40, {
    message: "Too many scenario levers",
  });

const KpisSchema = z.object({
  endYearCash: FiniteNumber,
  lowestCashMonth: ShortString(40),
  lowestCashValue: FiniteNumber,
  totalInflow: FiniteNumber,
  totalOutflow: FiniteNumber,
  netCashFlow: FiniteNumber,
  monthsNegative: FiniteNumber,
});

export const NarrativeInputSchema = z.object({
  scenarioName: ShortString(200).optional().default("Untitled Scenario"),
  levers: LeversSchema,
  results: z.array(z.record(ShortString(60), Primitive)).max(60),
  kpis: KpisSchema,
  monteCarlo: z
    .object({
      iterations: FiniteNumber.optional(),
      worstCaseEndYear: FiniteNumber,
      bestCaseEndYear: FiniteNumber,
      medianEndYear: FiniteNumber,
      maxProbabilityNegative: FiniteNumber,
      dangerMonths: z.array(ShortString(40)).max(24),
      perMonthNegative: z
        .array(z.object({ month: ShortString(40), probability: FiniteNumber }))
        .max(24)
        .optional(),
    })
    .optional(),
});

export const StakeholdersInputSchema = z.object({
  scenarioName: ShortString(200).optional().default("Untitled Scenario"),
  levers: LeversSchema,
  kpis: KpisSchema,
  narrative: z
    .object({
      headline: ShortString(500).optional(),
      summary: ShortString(4000).optional(),
      urgency: ShortString(20).optional(),
    })
    .optional(),
  monteCarlo: z
    .object({
      medianEndYear: FiniteNumber,
      worstCaseEndYear: FiniteNumber,
      bestCaseEndYear: FiniteNumber,
      maxProbabilityNegative: FiniteNumber,
      dangerMonths: z.array(ShortString(40)).max(24),
    })
    .optional(),
});

export type NarrativeInput = z.infer<typeof NarrativeInputSchema>;
export type StakeholdersInput = z.infer<typeof StakeholdersInputSchema>;
