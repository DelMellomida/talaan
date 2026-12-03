import type { Money } from "../contracts/types";

export function minorUnits(value: Money): bigint {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError("Money must be a safe integer in minor units.");
  }
  return BigInt(value);
}

export function checkedMoney(value: bigint): Money {
  const result = Number(value);
  if (!Number.isSafeInteger(result)) {
    throw new RangeError("Calculated money exceeds the safe integer range.");
  }
  return result;
}

/** Round exact fractions to the nearest centavo, with ties away from zero. */
export function roundedMinorUnits(
  numerator: bigint,
  denominator: bigint,
): bigint {
  const magnitude = numerator < 0n ? -numerator : numerator;
  const rounded = (2n * magnitude + denominator) / (2n * denominator);
  return numerator < 0n ? -rounded : rounded;
}

export function roundMoney(numerator: bigint, denominator: bigint): Money {
  return checkedMoney(roundedMinorUnits(numerator, denominator));
}
