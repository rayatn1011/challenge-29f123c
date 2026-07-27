import { z } from "zod";

import { calculationScenarioIds, type CalculationScenarioId } from "./calculation-scenario";

export interface CalculationScenarioSearchParams {
  case: CalculationScenarioCase;
}

// Derive the numeric search values from the scenario IDs so the two unions cannot drift apart.
export type CalculationScenarioCase =
  CalculationScenarioId extends `${infer ScenarioCase extends number}` ? ScenarioCase : never;

// Scenario IDs are strings for UI controls, while validated search represents `case` as a number.
export const calculationScenarioCases = calculationScenarioIds.map(
  (scenarioId) => Number(scenarioId) as CalculationScenarioCase,
);

const calculationScenarioCaseSet = new Set<number>(calculationScenarioCases);

function getSearchRecord(input: unknown): Record<string, unknown> {
  return typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};
}

function isCalculationScenarioCase(value: unknown): value is CalculationScenarioCase {
  return typeof value === "number" && calculationScenarioCaseSet.has(value);
}

export function normalizeCalculationScenarioSearch(
  input: unknown,
): CalculationScenarioSearchParams {
  const candidate = getSearchRecord(input).case;

  // Invalid or missing search input always resolves to the first supported scenario.
  return {
    case: isCalculationScenarioCase(candidate)
      ? candidate
      : toCalculationScenarioCase(calculationScenarioIds[0]),
  };
}

export function isCalculationScenarioSearchCanonical(
  searchString: string,
  search: CalculationScenarioSearchParams,
): boolean {
  // Parsed search cannot reveal extra keys or alternate encodings, so compare the raw query.
  return searchString === `?case=${search.case}`;
}

export function toCalculationScenarioId(
  scenarioCase: CalculationScenarioCase,
): CalculationScenarioId {
  return String(scenarioCase) as CalculationScenarioId;
}

export function toCalculationScenarioCase(
  scenarioId: CalculationScenarioId,
): CalculationScenarioCase {
  return Number(scenarioId) as CalculationScenarioCase;
}

export const calculationScenarioSearchSchema = z
  .unknown()
  .transform(normalizeCalculationScenarioSearch);
