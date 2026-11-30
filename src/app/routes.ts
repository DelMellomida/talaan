export const screens = [
  ["dashboard", "Dashboard"],
  ["transactions", "Transactions"],
  ["accounts", "Accounts"],
  ["loans", "Loans"],
  ["budget", "Budget"],
  ["monthly", "Monthly summary"],
  ["net-worth", "Net worth"],
  ["goals", "Savings goals"],
  ["settings", "Settings"],
  ["backup", "Backup and import"],
] as const;

export type Screen = (typeof screens)[number][0];

export function screenPath(screen: Screen) {
  return screen === "dashboard" ? "/app/" : `/app/${screen}/`;
}
