import { describe, expect, it } from "vitest";
import {
  BACKUP_PBKDF2_ITERATIONS,
  decryptBackup,
  encryptBackup,
  makeBackup,
  parseBackup,
  serializeBackup,
} from "../../../src/data/backup";
import { defaultSettings, demoData } from "../../../src/data/defaults";

const stamp = "2026-11-29T00:00:00.000Z";
const passphrase = "synthetic worksheet lantern";
const settings = defaultSettings();
const data = { ...demoData(settings), settings };

describe("versioned backups", () => {
  it("round-trips all tables and settings and rejects dangling references", () => {
    const backup = makeBackup(data, stamp);
    expect(parseBackup(serializeBackup(backup))).toEqual(backup);
    expect(() =>
      parseBackup(
        JSON.stringify({ ...backup, data: { ...data, accounts: [] } }),
      ),
    ).toThrow(/Transaction account/u);
    expect(() => parseBackup("{")).toThrow(/valid JSON/u);
  });

  it("rejects fractional money and impossible calendar dates", () => {
    const backup = makeBackup(data, stamp);
    const record = data.transactions[0];
    for (const edit of [{ amount: 5.5 }, { date: "2026-02-30" }]) {
      const invalid = {
        ...backup,
        data: { ...data, transactions: [{ ...record, ...edit }] },
      };
      expect(() => parseBackup(JSON.stringify(invalid))).toThrow();
    }
  });

  it("encrypts with fresh salt and IV, restores with the right password, and rejects wrong or weak inputs", async () => {
    const original = makeBackup(data, stamp);
    const first = await encryptBackup(original, passphrase);
    const second = await encryptBackup(original, passphrase);
    expect(first.kdf.iterations).toBe(BACKUP_PBKDF2_ITERATIONS);
    expect(first.kdf.iterations).toBeGreaterThanOrEqual(600_000);
    expect(first.kdf.salt).not.toBe(second.kdf.salt);
    expect(first.cipher.iv).not.toBe(second.cipher.iv);
    expect(JSON.stringify(first)).not.toContain(
      data.transactions[0].description,
    );
    await expect(
      decryptBackup(JSON.stringify(first), passphrase),
    ).resolves.toEqual(original);
    await expect(
      decryptBackup(first, "different synthetic password"),
    ).rejects.toThrow(/Check the passphrase/u);
    await expect(
      decryptBackup(
        { ...first, kdf: { ...first.kdf, iterations: 599_999 } },
        passphrase,
      ),
    ).rejects.toThrow(/unsupported encryption settings/u);
    await expect(encryptBackup(original, "fourteen-chars")).rejects.toThrow(
      /15–1024/u,
    );
  });
});
