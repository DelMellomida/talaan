export {
  decryptBackup,
  encryptBackup,
  makeBackup,
  parseBackup,
  serializeBackup,
  MINIMUM_BACKUP_PASSPHRASE_LENGTH,
} from "../data/backup";
export {
  exportTransactionCsv,
  previewTransactionCsv,
  readCsv,
  suggestTransactionCsvMapping,
} from "../data/csv";
export {
  exportBackupXlsx,
  parseBackupXlsx,
  previewLegacyWorkbook,
} from "../data/xlsx";
export { isBackupStale } from "../data/repository";

export function downloadFile(
  contents: string | Uint8Array,
  mime: string,
  name: string,
) {
  const payload =
    typeof contents === "string" ? contents : Uint8Array.from(contents).buffer;
  const url = URL.createObjectURL(new Blob([payload], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
