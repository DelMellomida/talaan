import { expect, type Page } from "@playwright/test";

export async function waitForTrackerRoute(page: Page, route: string) {
  if (!/^\/app(?:\/|$)/.test(route)) return;

  await expect(
    page.getByRole("navigation", { name: "Tracker screens" }),
  ).toBeVisible();
  await expect(
    page.getByText("Opening your tracker", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "We couldn’t open the tracker" }),
  ).toHaveCount(0);
}

type AccountInput = {
  name: string;
  type: string;
  openingBalance: string;
  card?: { limit: string; dueDay: string };
};

export function accountRow(page: Page, name: string) {
  return page.getByRole("row").filter({
    has: page.getByRole("rowheader", { name, exact: true }),
  });
}

export async function addAccount(page: Page, input: AccountInput) {
  const form = page.getByTestId("account-form");
  await form.getByTestId("account-name").fill(input.name);
  await form.getByTestId("account-type").selectOption({ label: input.type });
  await form.getByTestId("account-opening-balance").fill(input.openingBalance);
  if (input.card) {
    await form.getByTestId("account-credit-limit").fill(input.card.limit);
    await form.getByTestId("account-due-day").fill(input.card.dueDay);
  }
  await form.getByTestId("save-account").click();
  await expect(accountRow(page, input.name)).toBeVisible();
  await expect(form.getByTestId("account-name")).toHaveValue("");
}

export function pesoLabel(centavos: number) {
  const amount = BigInt(centavos);
  const unsigned = amount < 0n ? -amount : amount;
  const whole = new Intl.NumberFormat("en-PH").format(unsigned / 100n);
  const fraction = String(unsigned % 100n).padStart(2, "0");
  return `${amount < 0n ? "−" : ""}₱${whole}.${fraction}`;
}
