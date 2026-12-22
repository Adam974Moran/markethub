import type { Currency } from "./types";

const SYMBOL: Record<Currency, string> = { RUB: "₽", BYN: "Br" };

/** Format kopecks as a localized price string, e.g. 249900 RUB -> "2 499,00 ₽". */
export function formatPrice(cents: number, currency: Currency): string {
  const amount = (cents / 100).toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount} ${SYMBOL[currency]}`;
}