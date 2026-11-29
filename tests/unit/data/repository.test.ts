import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Account, Transaction } from "../../../src/contracts/types";
import {
  createTrackerRepository,
  isBackupStale,
  requestPersistentStorage,
} from "../../../src/data/repository";

const names = new Set<string>();
const repositories: ReturnType<typeof createTrackerRepository>[] = [];
const cash: Account = {
  id: "sample-cash",
  name: "Synthetic cash",
  kind: "cash",
  accountTypeId: "cash",
  openingBalance: 5050,
};
const purchase: Transaction = {
  id: "sample-expense",
  date: "2025-02-03",
  description: "Synthetic purchase",
  accountId: cash.id,
  amount: 345,
  categoryId: "groceries",
  type: "expense",
};
const first = "2025-02-03T00:00:00.000Z";
const next = "2025-02-04T00:00:00.000Z";

function makeRepository(name = crypto.randomUUID()) {
  names.add(name);
  const repository = createTrackerRepository(name);
  repositories.push(repository);
  return repository;
}

afterEach(async () => {
  vi.unstubAllGlobals();
  for (const repository of repositories.splice(0)) repository.close();
  for (const name of names) await Dexie.delete(name);
  names.clear();
});

describe("IndexedDB tracker repository", () => {
  it("creates, reads and removes records while preserving referential integrity", async () => {
    const repo = makeRepository();
    await repo.accounts.put(cash);
    await repo.transactions.put(purchase);
    expect(await repo.accounts.get(cash.id)).toEqual(cash);
    await expect(repo.accounts.remove(cash.id)).rejects.toThrow(
      /Transaction account/u,
    );
    expect(await repo.transactions.list()).toEqual([purchase]);
    await repo.transactions.remove(purchase.id);
    await repo.accounts.remove(cash.id);
    expect(await repo.accounts.list()).toEqual([]);
  });

  it("rejects invalid restore and imports without partially applying valid rows", async () => {
    const repo = makeRepository();
    await repo.accounts.put(cash);
    const original = await repo.snapshot();
    await expect(
      repo.importTransactions([
        purchase,
        { ...purchase, id: "broken", accountId: "missing" },
      ]),
    ).rejects.toThrow(/Transaction account/u);
    expect(await repo.snapshot()).toEqual(original);
    await repo.importTransactions([purchase]);
    const saved = await repo.snapshot();
    await expect(repo.restore({ ...saved, accounts: [] })).rejects.toThrow(
      /Transaction account/u,
    );
    expect(await repo.snapshot()).toEqual(saved);
    await repo.clear();
    await repo.restore(saved);
    expect(await repo.snapshot()).toEqual(saved);
  });

  it("keeps demo markers local and clears demo data without affecting personal data", async () => {
    const repo = makeRepository();
    await repo.accounts.put(cash);
    await repo.transactions.put(purchase);
    const original = await repo.snapshot();
    await repo.loadDemo();
    await repo.loadDemo();
    expect(await repo.isDemo("accounts", "demo-cash")).toBe(true);
    expect(await repo.accounts.list()).toHaveLength(5);
    expect(await repo.snapshot()).toEqual(original);
    await expect(
      repo.transactions.put({
        ...purchase,
        id: "sample-other",
        accountId: "demo-cash",
      }),
    ).rejects.toThrow(/regular account/u);
    await repo.clearDemo();
    expect(await repo.accounts.list()).toEqual([cash]);
    expect(await repo.snapshot()).toEqual(original);
  });

  it("opens pre-v2 IndexedDB data without dropping records and stores version-two backup metadata", async () => {
    const name = crypto.randomUUID();
    names.add(name);
    const legacy = new Dexie(name);
    legacy.version(1).stores({
      accounts: "id",
      transactions: "id",
      loans: "id",
      budgets: "id",
      goals: "id",
      settings: "id",
    });
    try {
      await legacy
        .table("accounts")
        .put({ id: cash.id, record: cash, demo: false });
    } finally {
      legacy.close();
    }
    const repo = makeRepository(name);
    expect(await repo.accounts.get(cash.id)).toEqual(cash);
    expect(await repo.getBackupStatus()).toEqual({ lastExportedAt: null });
    await repo.markBackupExported(next);
    await repo.markBackupExported(first);
    expect(await repo.getBackupStatus()).toEqual({ lastExportedAt: next });
    await repo.clear();
    expect(await repo.getBackupStatus()).toEqual({ lastExportedAt: null });
  });

  it("reports storage persistence availability and backup staleness", async () => {
    expect(isBackupStale(first, next, 1)).toBe(true);
    expect(isBackupStale(first, next, 2)).toBe(false);
    expect(isBackupStale(null, next, 2)).toBe(true);
    vi.stubGlobal("navigator", { storage: { persist: async () => true } });
    await expect(requestPersistentStorage()).resolves.toBe("persisted");
    vi.stubGlobal("navigator", { storage: { persist: async () => false } });
    await expect(requestPersistentStorage()).resolves.toBe("not-persisted");
    vi.stubGlobal("navigator", {});
    await expect(requestPersistentStorage()).resolves.toBe("unavailable");
  });
});
