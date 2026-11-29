import type { DateRange } from "../contracts/domain";
import type { LocalDate, MonthKey } from "../contracts/types";

export function monthKey(year: number, month: number): MonthKey {
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new RangeError("Calendar year must be between 1 and 9999.");
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}` as MonthKey;
}

export function yearMonths(year: number): readonly MonthKey[] {
  return Array.from({ length: 12 }, (_, index) => monthKey(year, index + 1));
}

function monthLength(year: number, month: number): number {
  if (month === 2) {
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    return leap ? 29 : 28;
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

function dayInMonth(month: MonthKey, day: number): LocalDate {
  const year = Number(month.slice(0, 4));
  const number = Number(month.slice(5, 7));
  const clamped = Math.min(day, monthLength(year, number));
  return `${month}-${String(clamped).padStart(2, "0")}` as LocalDate;
}

export function monthEnd(month: MonthKey): LocalDate {
  return dayInMonth(month, 31);
}

/** Excel EDATE semantics, with no time zone or DST conversion. */
export function addCalendarMonths(date: LocalDate, offset: number): LocalDate {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const shifted = year * 12 + month - 1 + offset;
  return dayInMonth(
    monthKey(Math.floor(shifted / 12), (shifted % 12) + 1),
    Number(date.slice(8, 10)),
  );
}

export function budgetPeriod(month: MonthKey, startDay: number): DateRange {
  if (!Number.isInteger(startDay) || startDay < 1 || startDay > 31) {
    throw new RangeError("Budget period start day must be between 1 and 31.");
  }
  const start = dayInMonth(month, startDay);
  if (startDay === 1) {
    return { start, end: monthEnd(month) };
  }
  const nextMonth = addCalendarMonths(dayInMonth(month, 1), 1).slice(
    0,
    7,
  ) as MonthKey;
  const nextStart = dayInMonth(nextMonth, startDay);
  return {
    start,
    end: dayInMonth(nextMonth, Number(nextStart.slice(8, 10)) - 1),
  };
}

/** The number of monthly contributions from today, with any partial month rounded up. */
export function contributionMonths(today: LocalDate, due: LocalDate): number {
  if (due <= today) {
    return 1;
  }
  const years = Number(due.slice(0, 4)) - Number(today.slice(0, 4));
  const months = Number(due.slice(5, 7)) - Number(today.slice(5, 7));
  const interval = years * 12 + months;
  return interval + (addCalendarMonths(today, interval) < due ? 1 : 0);
}
