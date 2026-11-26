import type { CostSnapshot, Product, Settings } from "./types";
import { Decimal } from "decimal.js";

export const money = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
    .format(value)
    .replace(/\u00a0/g, " ");
export const decimal = (value: number, digits = 0) =>
  new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
export const inputNumber = (value: number) => String(value).replace(".", ",");
export const inputMoney = (value: number) =>
  new Decimal(value).toFixed(2, Decimal.ROUND_HALF_UP).replace(".", ",");
export const duration = (minutes: number) =>
  `${Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)} h ` : ""}${minutes % 60 ? `${minutes % 60} min` : minutes === 0 ? "0 min" : ""}`.trim();
export const roundCents = (value: Decimal.Value) =>
  new Decimal(value)
    .mul(100)
    .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    .toNumber();
export const printerHourly = (settings: Settings) =>
  new Decimal(settings.energy)
    .plus(settings.depreciation)
    .plus(settings.maintenance)
    .toNumber();

export function parseNumber(text: string): number | undefined {
  const clean = text.trim();
  if (!/^\d+(?:[,.]\d+)?$/.test(clean)) return undefined;
  const value = Number(clean.replace(",", "."));
  return Number.isFinite(value) && value <= 1e9 ? value : undefined;
}

export function validTime(hours: string, minutes: string, required = false) {
  const h = parseNumber(hours),
    m = parseNumber(minutes);
  return (
    h !== undefined &&
    m !== undefined &&
    Number.isInteger(h) &&
    Number.isInteger(m) &&
    m < 60 &&
    (!required || h * 60 + m > 0)
  );
}

export function validSettings(settings: Settings) {
  return (
    Object.values(settings).every(
      (v) => Number.isFinite(v) && v >= 0 && v <= 1e9,
    ) && settings.margin < 100
  );
}

type CostInput = Pick<
  Product,
  "grams" | "printMinutes" | "finishMinutes" | "additional"
>;
export function calculateCosts(
  input: CostInput,
  snapshot: CostSnapshot,
  salePrice?: number,
) {
  // Round each component in cents before summing, matching the visible breakdown.
  const filamentCents = roundCents(
    new Decimal(input.grams).div(1000).mul(snapshot.filament.pricePerKg),
  );
  const printingCents = roundCents(
    new Decimal(input.printMinutes)
      .div(60)
      .mul(printerHourly(snapshot.settings)),
  );
  const finishingCents = roundCents(
    new Decimal(input.finishMinutes).div(60).mul(snapshot.settings.labor),
  );
  const additionalCents = roundCents(input.additional);
  const totalCents =
    filamentCents + printingCents + finishingCents + additionalCents;
  const suggestedCents = new Decimal(totalCents)
    .div(new Decimal(1).minus(new Decimal(snapshot.settings.margin).div(100)))
    .ceil()
    .toNumber();
  const profitCents =
    salePrice !== undefined && salePrice > 0
      ? roundCents(salePrice) - totalCents
      : undefined;
  return {
    filament: filamentCents / 100,
    printing: printingCents / 100,
    finishing: finishingCents / 100,
    additional: additionalCents / 100,
    total: totalCents / 100,
    suggested: suggestedCents / 100,
    profit: profitCents === undefined ? undefined : profitCents / 100,
    margin:
      profitCents === undefined
        ? undefined
        : (profitCents / roundCents(salePrice!)) * 100,
  };
}
