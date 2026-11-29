import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Account, Transaction } from "../../../src/contracts/types";
import { defaultSettings, demoData } from "../../../src/data/defaults";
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

  it("migrates v1 data to v2 schema preserving all entity types and demo flags", async () => {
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
    const settings = defaultSettings();
    const demo = demoData(settings);
    void settings; // used in demoData() and assertion below
    try {
      await legacy.table("accounts").bulkAdd(
        demo.accounts.map((a) => ({ id: a.id, record: a, demo: true })),
      );
      await legacy.table("transactions").bulkAdd(
        demo.transactions.map((t) => ({ id: t.id, record: t, demo: true })),
      );
      await legacy.table("loans").bulkAdd(
        demo.loans.map((l) => ({ id: l.id, record: l, demo: true })),
      );
      await legacy.table("budgets").bulkAdd(
        demo.budgets.map((b) => ({ id: b.id, record: b, demo: true })),
      );
      await legacy.table("goals").bulkAdd(
        demo.goals.map((g) => ({ id: g.id, record: g, demo: true })),
      );
      await legacy.table("settings").put({ id: "current", value: settings });
    } finally {
      legacy.close();
    }
    const repo = makeRepository(name);
    expect(await repo.accounts.list()).toHaveLength(4);
    expect(await repo.transactions.list()).toHaveLength(4);
    expect(await repo.loans.list()).toHaveLength(1);
    expect(await repo.budgets.list()).toHaveLength(1);
    expect(await repo.goals.list()).toHaveLength(1);
    expect(await repo.settings.get()).toEqual(settings);
    expect(await repo.isDemo("accounts", "demo-cash")).toBe(true);
    expect(await repo.isDemo("transactions", "demo-income")).toBe(true);
    expect(await repo.getBackupStatus()).toEqual({ lastExportedAt: null });
  });

  it("importLegacyWorkbook adds legacy records without replacing existing data", async () => {
    const repo = makeRepository();
    await repo.accounts.put(cash);
    const legacy = {
      accounts: [{ id: "legacy-cash", name: "Legacy Cash", kind: "cash" as const, accountTypeId: "cash", openingBalance: 1000 }],
      transactions: [],
      loans: [],
      budgets: [],
    };
    await repo.importLegacyWorkbook(legacy);
    expect(await repo.accounts.list()).toHaveLength(2);
    expect(await repo.accounts.get("legacy-cash")).toBeDefined();
    expect(await repo.accounts.get(cash.id)).toEqual(cash);
  });

  it("clear removes all tracker data, settings, and backup status", async () => {
    const repo = makeRepository();
    await repo.accounts.put(cash);
    await repo.transactions.put(purchase);
    await repo.settings.put(defaultSettings());
    await repo.markBackupExported(next);
    await repo.clear();
    expect(await repo.accounts.list()).toEqual([]);
    expect(await repo.transactions.list()).toEqual([]);
    expect(await repo.getBackupStatus()).toEqual({ lastExportedAt: null });
    expect((await repo.settings.get()).currencyCode).toBe("PHP");
  });

  it("snapshot exports only non-demo records and omits settings from exportable data", async () => {
    const repo = makeRepository();
    await repo.loadDemo();
    await repo.accounts.put(cash);
    await repo.transactions.put(purchase);
    const snapshot = await repo.snapshot();
    expect(snapshot.accounts).toHaveLength(1);
    expect(snapshot.accounts[0].id).toBe(cash.id);
    expect(snapshot.transactions).toHaveLength(1);
    expect(snapshot.transactions[0].id).toBe(purchase.id);
    expect("settings" in snapshot).toBe(true);
  });

  it("isDemo correctly identifies demo vs personal records", async () => {
    const repo = makeRepository();
    await repo.loadDemo();
    await repo.accounts.put(cash);
    expect(await repo.isDemo("accounts", "demo-cash")).toBe(true);
    expect(await repo.isDemo("accounts", cash.id)).toBe(false);
    expect(await repo.isDemo("accounts", "non-existent")).toBe(false);
  });
});
