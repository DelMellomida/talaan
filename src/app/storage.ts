import type { TrackerRepository } from "../contracts/repositories";
import type { BackupV1 } from "../contracts/backup";
import type { Ledger } from "../contracts/domain";
import type { Account, Loan } from "../contracts/types";
import {
  createTrackerRepository,
  requestPersistentStorage,
  type PersistenceStatus,
} from "../data/repository";
import { domainFunctions } from "../domain";

export { domainFunctions, requestPersistentStorage };
export type { PersistenceStatus };

export type TrackerData = BackupV1["data"] & {
  readonly demoIds: ReadonlySet<string>;
  readonly hasDemo: boolean;
  readonly lastExportedAt: string | null;
};

export function openTracker() {
  return createTrackerRepository();
}

export async function readTracker(
  repository: ReturnType<typeof openTracker>,
): Promise<TrackerData> {
  const [
    accounts,
    transactions,
    loans,
    budgets,
    goals,
    settings,
    backupStatus,
  ] = await Promise.all([
    repository.accounts.list(),
    repository.transactions.list(),
    repository.loans.list(),
    repository.budgets.list(),
    repository.goals.list(),
    repository.settings.get(),
    repository.getBackupStatus(),
  ]);
  const flags = await Promise.all([
    ...accounts.map(async ({ id }) =>
      (await repository.isDemo("accounts", id)) ? `accounts:${id}` : null,
    ),
    ...transactions.map(async ({ id }) =>
      (await repository.isDemo("transactions", id))
        ? `transactions:${id}`
        : null,
    ),
    ...loans.map(async ({ id }) =>
      (await repository.isDemo("loans", id)) ? `loans:${id}` : null,
    ),
    ...budgets.map(async ({ id }) =>
      (await repository.isDemo("budgets", id)) ? `budgets:${id}` : null,
    ),
    ...goals.map(async ({ id }) =>
      (await repository.isDemo("goals", id)) ? `goals:${id}` : null,
    ),
  ]);
  const demoIds = new Set(flags.filter((flag) => flag !== null));
  return {
    accounts,
    transactions,
    loans,
    budgets,
    goals,
    settings,
    demoIds,
    hasDemo: demoIds.size > 0,
    ...backupStatus,
  };
}

export function ledgerFrom(data: TrackerData): Ledger {
  return {
    accounts: data.accounts.filter(
      (account) => !missingLoanTerms(account, data.loans),
    ),
    transactions: data.transactions,
    loans: data.loans,
  };
}

export function missingLoanTerms(
  account: Account,
  loans: readonly Loan[],
): boolean {
  return (
    account.kind === "loan" &&
    !loans.some(({ accountId }) => accountId === account.id)
  );
}

export async function addLoanWithAccount(
  repository: TrackerRepository,
  account: Account,
  loan: Loan,
) {
  await repository.importLegacyWorkbook({
    accounts: [account],
    loans: [loan],
    budgets: [],
    transactions: [],
  });
}

export type TrackerAction = (repository: TrackerRepository) => Promise<void>;
export type Mutate = (
  action: TrackerAction,
  feedback: string | (() => string),
  undo?: TrackerAction,
) => Promise<boolean>;
