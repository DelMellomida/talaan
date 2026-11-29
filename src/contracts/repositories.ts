import type { BackupV1, LegacyWorkbookData } from "./backup";
import type {
  Account,
  BudgetLine,
  EntityId,
  Instant,
  Loan,
  SavingsGoal,
  Settings,
  Transaction,
} from "./types";

export interface EntityRepository<Entity extends { readonly id: EntityId }> {
  list(): Promise<readonly Entity[]>;
  get(id: EntityId): Promise<Entity | undefined>;
  put(entity: Entity): Promise<void>;
  /** Remove an entity if present. Preserve referential integrity. */
  remove(id: EntityId): Promise<void>;
}

export interface SettingsRepository {
  get(): Promise<Settings>;
  put(settings: Settings): Promise<void>;
}

export interface BackupStatus {
  readonly lastExportedAt: Instant | null;
}

export interface TrackerRepository {
  readonly accounts: EntityRepository<Account>;
  readonly transactions: EntityRepository<Transaction>;
  readonly loans: EntityRepository<Loan>;
  readonly budgets: EntityRepository<BudgetLine>;
  readonly goals: EntityRepository<SavingsGoal>;
  readonly settings: SettingsRepository;
  /** Read a consistent snapshot of all exportable data. */
  snapshot(): Promise<BackupV1["data"]>;
  /** Replace all exportable data atomically after validation. */
  restore(data: BackupV1["data"]): Promise<void>;
  /** Atomically import validated transactions without replacing existing records. */
  importTransactions(transactions: readonly Transaction[]): Promise<void>;
  /** Atomically import validated legacy records without replacing existing records. */
  importLegacyWorkbook(data: LegacyWorkbookData): Promise<void>;
  /** Insert labelled demo records without overwriting existing records. */
  loadDemo(): Promise<void>;
  /** Remove only demo records, preserving user data and referential integrity. */
  clearDemo(): Promise<void>;
  /** Remove all tracker data, settings, and backup status. */
  clear(): Promise<void>;
  getBackupStatus(): Promise<BackupStatus>;
  markBackupExported(at: Instant): Promise<void>;
}
