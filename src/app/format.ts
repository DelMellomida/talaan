import type { LocalDate, Money, MonthKey, Settings } from "../contracts/types";

export function localToday(now = new Date()): LocalDate {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}` as LocalDate;
}

export function monthOf(date: LocalDate) {
  return date.slice(0, 7) as MonthKey;
}

export function moneyLabel(amount: Money, settings: Settings) {
  const minor = BigInt(amount);
  const unsigned = minor < 0n ? -minor : minor;
  const whole = unsigned / 100n;
  const formatter = new Intl.NumberFormat(settings.numberLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const digits = new Intl.NumberFormat(settings.numberLocale, {
    useGrouping: false,
    minimumIntegerDigits: 2,
  });
  const body = formatter
    .formatToParts(whole)
    .map(({ type, value }) =>
      type === "fraction" ? digits.format(unsigned % 100n) : value,
    )
    .join("");
  return `${minor < 0n ? "−" : ""}${settings.currencySymbol}${body}`;
}

export function amountInput(amount: Money): string {
  const minor = BigInt(amount);
  const unsigned = minor < 0n ? -minor : minor;
  return `${minor < 0n ? "-" : ""}${unsigned / 100n}.${String(unsigned % 100n).padStart(2, "0")}`;
}

export function readAmount(value: string): Money | null {
  const match = /^(-?)(\d{1,16})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const amount =
    BigInt(match[2]!) * 100n + BigInt((match[3] ?? "").padEnd(2, "0"));
  const signed = match[1] ? -amount : amount;
  return Number.isSafeInteger(Number(signed)) ? Number(signed) : null;
}

export function dateLabel(date: LocalDate, settings: Settings) {
  const [year, month, day] = date.split("-");
  switch (settings.dateFormat) {
    case "DD/MM/YYYY":
      return `${day}/${month}/${year}`;
    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;
    default:
      return date;
  }
}

export function ratioLabel(ratio: number | null, locale: string) {
  return ratio === null
    ? "—"
    : new Intl.NumberFormat(locale, {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(ratio);
}

export function monthLabel(month: MonthKey) {
  const [year, number] = month.split("-").map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year!, number! - 1, 1);
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function validMonth(value: string): value is MonthKey {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value.slice(0, 4) !== "0000";
}
