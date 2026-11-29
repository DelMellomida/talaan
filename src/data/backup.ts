import {
  BACKUP_VERSION,
  ENCRYPTED_BACKUP_VERSION,
  type BackupV1,
  type EncryptedBackupV1,
} from "../contracts/backup";
import type { Instant } from "../contracts/types";
import { assertBackup, object } from "./validation";

export const MINIMUM_BACKUP_PASSPHRASE_LENGTH = 15;
export const BACKUP_PBKDF2_ITERATIONS = 600_000;
const MAXIMUM_BACKUP_PBKDF2_ITERATIONS = 2_000_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

export function makeBackup(
  data: BackupV1["data"],
  exportedAt: Instant,
): BackupV1 {
  const backup: BackupV1 = {
    format: "talaan-backup",
    version: BACKUP_VERSION,
    exportedAt,
    data,
  };
  assertBackup(backup);
  return backup;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text.replace(/^\uFEFF/u, "")) as unknown;
  } catch {
    throw new Error("This file is not valid JSON.");
  }
}

export function parseBackup(text: string): BackupV1 {
  const data = parseJson(text);
  assertBackup(data);
  return data;
}

export function serializeBackup(backup: BackupV1): string {
  assertBackup(backup);
  return JSON.stringify(backup, null, 2);
}

function requirePassphrase(passphrase: string): void {
  const length = [...passphrase].length;
  if (
    length < MINIMUM_BACKUP_PASSPHRASE_LENGTH ||
    length > 1024 ||
    passphrase.trim() === ""
  ) {
    throw new Error(
      `Use ${MINIMUM_BACKUP_PASSPHRASE_LENGTH}–1024 characters. Several unrelated words are easier to remember.`,
    );
  }
}

function encode64(bytes: Uint8Array): string {
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
  }
  return btoa(chunks.join(""));
}

function decode64(value: unknown, field: string): Uint8Array<ArrayBuffer> {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/u.test(value)
  ) {
    throw new Error(`Encrypted backup has an invalid ${field}.`);
  }
  try {
    const binary = atob(value);
    if (btoa(binary) !== value) throw new Error("Noncanonical base64");
    return Uint8Array.from(binary, (byte) => byte.charCodeAt(0));
  } catch {
    throw new Error(`Encrypted backup has an invalid ${field}.`);
  }
}

async function deriveKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<CryptoKey> {
  const input = encoder.encode(passphrase);
  try {
    const key = await crypto.subtle.importKey("raw", input, "PBKDF2", false, [
      "deriveKey",
    ]);
    return await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      key,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  } finally {
    input.fill(0);
  }
}

function encryptedParts(value: unknown) {
  const envelope = object(value, "Encrypted backup");
  if (
    envelope.format !== "talaan-encrypted-backup" ||
    envelope.version !== ENCRYPTED_BACKUP_VERSION
  ) {
    throw new Error(
      "This encrypted backup format or version is not supported.",
    );
  }
  const kdf = object(envelope.kdf, "Encrypted backup key settings");
  const cipher = object(envelope.cipher, "Encrypted backup cipher settings");
  const { iterations } = kdf;
  if (
    kdf.algorithm !== "PBKDF2" ||
    kdf.hash !== "SHA-256" ||
    typeof iterations !== "number" ||
    !Number.isSafeInteger(iterations) ||
    iterations < BACKUP_PBKDF2_ITERATIONS ||
    iterations > MAXIMUM_BACKUP_PBKDF2_ITERATIONS ||
    cipher.algorithm !== "AES-GCM"
  ) {
    throw new Error(
      "This encrypted backup uses unsupported encryption settings.",
    );
  }
  const salt = decode64(kdf.salt, "salt");
  const iv = decode64(cipher.iv, "IV");
  const ciphertext = decode64(envelope.ciphertext, "ciphertext");
  if (
    salt.length !== SALT_BYTES ||
    iv.length !== IV_BYTES ||
    ciphertext.length <= TAG_BYTES
  ) {
    throw new Error(
      "This encrypted backup contains invalid encryption fields.",
    );
  }
  return { iterations, salt, iv, ciphertext };
}

export async function encryptBackup(
  backup: BackupV1,
  passphrase: string,
): Promise<EncryptedBackupV1> {
  requirePassphrase(passphrase);
  const plaintext = encoder.encode(serializeBackup(backup));
  try {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const key = await deriveKey(passphrase, salt, BACKUP_PBKDF2_ITERATIONS);
    const bytes = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, tagLength: 128 },
      key,
      plaintext,
    );
    return {
      format: "talaan-encrypted-backup",
      version: ENCRYPTED_BACKUP_VERSION,
      kdf: {
        algorithm: "PBKDF2",
        hash: "SHA-256",
        iterations: BACKUP_PBKDF2_ITERATIONS,
        salt: encode64(salt),
      },
      cipher: { algorithm: "AES-GCM", iv: encode64(iv) },
      ciphertext: encode64(new Uint8Array(bytes)),
    };
  } finally {
    plaintext.fill(0);
  }
}

export async function decryptBackup(
  file: string | EncryptedBackupV1,
  passphrase: string,
): Promise<BackupV1> {
  requirePassphrase(passphrase);
  const parts = encryptedParts(
    typeof file === "string" ? parseJson(file) : file,
  );
  const key = await deriveKey(passphrase, parts.salt, parts.iterations);
  let plaintext: ArrayBuffer;
  try {
    plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: parts.iv, tagLength: 128 },
      key,
      parts.ciphertext,
    );
  } catch {
    throw new Error(
      "Could not unlock this backup. Check the passphrase or try another backup.",
    );
  }
  try {
    return parseBackup(decoder.decode(plaintext));
  } finally {
    new Uint8Array(plaintext).fill(0);
  }
}
