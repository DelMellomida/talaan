import Dexie, { type Table } from "dexie";
import type { BackupV1, LegacyWorkbookData } from "../contracts/backup";
import type {
  EntityRepository,
  TrackerRepository,
} from "../contracts/repositories";
import type {
  Account,
  BudgetLine,
  Instant,
  Loan,
  SavingsGoal,
  Settings,
  Transaction,
} from "../contracts/types";
import { defaultSettings, demoData } from "./defaults";
import { assertData, instant } from "./validation";

type Data = BackupV1["data"];
type EntityTable = Exclude<keyof Data, "settings">;
type Entity = Data[EntityTable][number];
type Stored<T extends Entity = Entity> = {
  id: string;
  record: T;
  demo: boolean;
};
type TableRows = Record<EntityTable, Stored[]>;
const tableNames = [
  "accounts",
  "transactions",
  "loans",
  "budgets",
  "goals",
] as const;
const schemaV1 = {
  accounts: "id",
  transactions: "id",
  loans: "id",
  budgets: "id",
  goals: "id",
  settings: "id",
};
const SETTINGS_ID = "current";
const BACKUP_ID = "backup";
export const TRACKER_SCHEMA_VERSION = 2;

class TrackerDatabase extends Dexie {
  accounts!: Table<Stored<Account>, string>;
  transactions!: Table<Stored<Transaction>, string>;
  loans!: Table<Stored<Loan>, string>;
  budgets!: Table<Stored<BudgetLine>, string>;
  goals!: Table<Stored<SavingsGoal>, string>;
  settings!: Table<{ id: string; value: Settings }, string>;
  metadata!: Table<{ id: string; lastExportedAt: Instant }, string>;

  constructor(name: string) {
    super(name);
    this.version(1).stores(schemaV1);
    // v2 adds last-backup status. v1 entity records and their demo flags remain intact.
    this.version(TRACKER_SCHEMA_VERSION).stores({
      ...schemaV1,
      metadata: "id",
    });
  }
}

function wrapped<T extends Entity>(record: T, demo: boolean): Stored<T> {
  return { id: record.id, record, demo };
}

function rowsAsData(rows: TableRows, settings: Settings): Data {
  // The table name is preserved when reading or updating its typed records.
  return Object.assign(
    Object.fromEntries(
      tableNames.map((name) => [name, rows[name].map((row) => row.record)]),
    ),
    { settings },
  ) as unknown as Data;
}

function requireValidRows(rows: TableRows, settings: Settings): void {
  assertData(rowsAsData(rows, settings));
  const demoAccounts = new Set(
    rows.accounts.filter((row) => row.demo).map((row) => row.id),
  );
  const userAccountReferences = [
    ...rows.transactions
      .filter((row) => !row.demo)
      .flatMap(({ record }) => {
        const transaction = record as Transaction;
        return [transaction.accountId, transaction.toAccountId];
      }),
    ...rows.loans
      .filter((row) => !row.demo)
      .map(({ record }) => (record as Loan).accountId),
    ...rows.goals
      .filter((row) => !row.demo)
      .map(({ record }) => (record as SavingsGoal).linkedAccountId),
  ];
  if (
    userAccountReferences.some(
      (id) => typeof id === "string" && demoAccounts.has(id),
    )
  ) {
    throw new Error(
      "Choose a regular account for your own records. Demo accounts are cleared with demo data.",
    );
  }
}

export interface BrowserTrackerRepository extends TrackerRepository {
  /** Expose demo labels without extending the shared entities or backup format. */
  isDemo(table: EntityTable, id: string): Promise<boolean>;
  close(): void;
}

export function createTrackerRepository(
  name = "talaan",
): BrowserTrackerRepository {
  const database = new TrackerDatabase(name);
  const getSettings = async () =>
    (await database.settings.get(SETTINGS_ID))?.value ?? defaultSettings();
  const entityTable = (name: EntityTable): Table<Stored, string> =>
    database.table(name);
  const readRows = async (): Promise<TableRows> => {
    const [accounts, transactions, loans, budgets, goals] = await Promise.all([
      database.accounts.toArray(),
      database.transactions.toArray(),
      database.loans.toArray(),
      database.budgets.toArray(),
      database.goals.toArray(),
    ]);
    return { accounts, transactions, loans, budgets, goals };
  };
  const tables = [
    ...tableNames.map((name) => database.table(name)),
    database.settings,
    database.metadata,
  ];
  const write = <T>(fn: () => Promise<T>): Promise<T> =>
    database.transaction("rw", tables, fn);
  const read = <T>(fn: () => Promise<T>): Promise<T> =>
    database.transaction("r", tables, fn);
  const clearRecords = async () => {
    await Promise.all(tableNames.map((name) => entityTable(name).clear()));
  };

  function entities<T extends Entity>(
    name: EntityTable,
    table: Table<Stored<T>, string>,
  ): EntityRepository<T> {
    return {
      async list() {
        return (await table.toArray()).map((row) => row.record);
      },
      async get(id) {
        return (await table.get(id))?.record;
      },
      async put(record) {
        await write(async () => {
          const rows = await readRows();
          const previous = rows[name].find((row) => row.id === record.id);
          const item = wrapped(record, previous?.demo ?? false);
          rows[name] = [
            ...rows[name].filter((row) => row.id !== item.id),
            item,
          ];
          requireValidRows(rows, await getSettings());
          await table.put(item);
        });
      },
      async remove(id) {
        await write(async () => {
          const rows = await readRows();
          rows[name] = rows[name].filter((row) => row.id !== id);
          requireValidRows(rows, await getSettings());
          await table.delete(id);
        });
      },
    };
  }

  async function append(
    data: Partial<Omit<Data, "settings">>,
    demo = false,
  ): Promise<void> {
    await write(async () => {
      const rows = await readRows();
      const settings = await getSettings();
      const seed = demo ? demoData(settings) : undefined;
      const occupiedCategories = new Set(
        rows.budgets.map(({ record }) => (record as BudgetLine).categoryId),
      );
      const additions =
        seed === undefined
          ? data
          : {
              ...seed,
              budgets: seed.budgets.filter(
                (budget) => !occupiedCategories.has(budget.categoryId),
              ),
            };
      const pending = new Map<EntityTable, Stored[]>();
      for (const name of tableNames) {
        const existing = new Map(rows[name].map((row) => [row.id, row]));
        const added: Stored[] = [];
        for (const record of additions[name] ?? []) {
          const previous = existing.get(record.id);
          if (demo && previous?.demo === true) continue;
          if (previous !== undefined)
            throw new Error(`An imported ${name} ID already exists.`);
          const item = wrapped(record, demo);
          existing.set(record.id, item);
          added.push(item);
        }
        rows[name] = [...existing.values()];
        pending.set(name, added);
      }
      requireValidRows(rows, settings);
      await Promise.all(
        [...pending].map(([name, additions]) =>
          entityTable(name).bulkAdd(additions),
        ),
      );
    });
  }

  return {
    accounts: entities("accounts", database.accounts),
    transactions: entities("transactions", database.transactions),
    loans: entities("loans", database.loans),
    budgets: entities("budgets", database.budgets),
    goals: entities("goals", database.goals),
    settings: {
      get: getSettings,
      async put(value) {
        await write(async () => {
          requireValidRows(await readRows(), value);
          await database.settings.put({ id: SETTINGS_ID, value });
        });
      },
    },
    async snapshot() {
      return read(async () => {
        const rows = await readRows();
        // Export personal records only, so restoring a backup cannot turn demo rows into actual finances.
        for (const name of tableNames)
          rows[name] = rows[name].filter((row) => !row.demo);
        return rowsAsData(rows, await getSettings());
      });
    },
    async restore(data) {
      assertData(data);
      await write(async () => {
        await clearRecords();
        await Promise.all(
          tableNames.map((name) =>
            entityTable(name).bulkAdd(
              data[name].map((record) => wrapped(record, false)),
            ),
          ),
        );
        await database.settings.put({ id: SETTINGS_ID, value: data.settings });
      });
    },
    importTransactions(transactions) {
      return append({ transactions });
    },
    importLegacyWorkbook(data: LegacyWorkbookData) {
      return append(data);
    },
    loadDemo() {
      return append({}, true);
    },
    async clearDemo() {
      await write(async () => {
        const rows = await readRows();
        const deletions = new Map<EntityTable, string[]>();
        for (const name of tableNames) {
          deletions.set(
            name,
            rows[name].filter((row) => row.demo).map((row) => row.id),
          );
          rows[name] = rows[name].filter((row) => !row.demo);
        }
        requireValidRows(rows, await getSettings());
        await Promise.all(
          [...deletions].map(([name, ids]) =>
            entityTable(name).bulkDelete(ids),
          ),
        );
      });
    },
    async clear() {
      await write(async () => {
        await clearRecords();
        await database.settings.clear();
        await database.metadata.clear();
      });
    },
    async getBackupStatus() {
      return {
        lastExportedAt:
          (await database.metadata.get(BACKUP_ID))?.lastExportedAt ?? null,
      };
    },
    async markBackupExported(at) {
      instant(at, "Backup timestamp");
      await write(async () => {
        const prior = await database.metadata.get(BACKUP_ID);
        if (prior === undefined || prior.lastExportedAt < at) {
          await database.metadata.put({ id: BACKUP_ID, lastExportedAt: at });
        }
      });
    },
    async isDemo(table, id) {
      return (await entityTable(table).get(id))?.demo === true;
    },
    close() {
      database.close();
    },
  };
}

export type PersistenceStatus = "persisted" | "not-persisted" | "unavailable";

export async function requestPersistentStorage(): Promise<PersistenceStatus> {
  const storage = globalThis.navigator?.storage;
  if (storage === undefined || typeof storage.persist !== "function")
    return "unavailable";
  try {
    return (await storage.persist()) ? "persisted" : "not-persisted";
  } catch {
    return "unavailable";
  }
}

export function isBackupStale(
  lastExportedAt: Instant | null,
  now: Instant,
  afterDays: number,
): boolean {
  instant(now, "Current timestamp");
  if (!Number.isSafeInteger(afterDays) || afterDays < 1)
    throw new Error("Choose a positive number of days.");
  if (lastExportedAt === null) return true;
  instant(lastExportedAt, "Backup timestamp");
  return (
    (Date.parse(now) - Date.parse(lastExportedAt)) / 86_400_000 >= afterDays
  );
}
