import { store } from "@/config/store";

const ZERO_DECIMAL = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "JPY",
  "KMF",
  "KRW",
  "MGA",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
]);

export function minorDigits(currency: string) {
  return ZERO_DECIMAL.has(currency.toUpperCase()) ? 0 : 2;
}

/** Catalog and config prices are major units. Gateways want minor units (cents). */
export function toMinor(major: number, currency = store.currency) {
  const digits = minorDigits(currency);
  return Math.round(major * 10 ** digits);
}

export function formatMoney(
  minor: number,
  currency = store.currency,
  locale = store.locale,
) {
  const digits = minorDigits(currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(minor / 10 ** digits);
}

export function formatRate(rate: number) {
  const value = rate * 100;
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}
