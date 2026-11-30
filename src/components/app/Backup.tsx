import { useState } from "preact/hooks";
import type { TrackerRepository } from "../../contracts/repositories";
import {
  TRANSACTION_CSV_COLUMNS,
  type BackupV1,
  type ImportIssue,
  type LegacyWorkbookData,
  type TransactionCsvMapping,
} from "../../contracts/backup";
import type { LocalDate, Transaction } from "../../contracts/types";
import {
  decryptBackup,
  downloadFile,
  encryptBackup,
  exportBackupXlsx,
  exportTransactionCsv,
  isBackupStale,
  makeBackup,
  MINIMUM_BACKUP_PASSPHRASE_LENGTH,
  parseBackup,
  parseBackupXlsx,
  previewLegacyWorkbook,
  previewTransactionCsv,
  readCsv,
  serializeBackup,
  suggestTransactionCsvMapping,
} from "../../app/backup-files";
import { dateLabel, moneyLabel } from "../../app/format";
import type {
  Mutate,
  PersistenceStatus,
  TrackerAction,
  TrackerData,
} from "../../app/storage";
import { Button, Checkbox, Dialog, Field, Select, Table } from "../ui";

type Props = { data: TrackerData; mutate: Mutate };
type ExportFormat = "encrypted" | "json" | "xlsx" | "csv";
type ImportFormat = ExportFormat | "legacy";
type Preview =
  | {
      type: "replace";
      data: BackupV1["data"];
      warnings?: readonly ImportIssue[];
    }
  | {
      type: "legacy";
      data: LegacyWorkbookData;
      warnings?: readonly ImportIssue[];
    }
  | { type: "csv"; rows: readonly Transaction[] };

const formats: Record<ExportFormat, string> = {
  encrypted: "Password-encrypted backup",
  json: "JSON backup",
  xlsx: "Excel (.xlsx) backup",
  csv: "Transaction CSV",
};
const maxFileBytes = 25 * 1024 * 1024;
const backupNudgeDays = 30;

function statusText(status?: PersistenceStatus) {
  if (!status)
    return "Checking whether this browser grants persistent storage.";
  if (status === "persisted")
    return "This browser granted persistent storage. Clearing browser data still removes your records.";
  return status === "unavailable"
    ? "This browser does not expose persistent storage controls. Keep a backup in a safe place."
    : "This browser did not grant persistent storage. Keep a backup in a safe place.";
}

export function Backup({
  data,
  mutate,
  storage,
}: Props & { storage?: PersistenceStatus }) {
  const now = new Date().toISOString();
  return (
    <div class="tracker-stack">
      <section class="tracker-panel tracker-stack">
        <h2>Storage and backups</h2>
        <p>{statusText(storage)}</p>
        <p data-testid="last-backup">
          {data.lastExportedAt
            ? `Last backup downloaded: ${dateLabel(data.lastExportedAt.slice(0, 10) as LocalDate, data.settings)}.`
            : "No backup downloaded yet."}
        </p>
        {isBackupStale(data.lastExportedAt, now, backupNudgeDays) && (
          <p>
            Download a backup before clearing browser data or moving devices.
          </p>
        )}
      </section>
      <BackupExport mutate={mutate} />
      <BackupImport data={data} mutate={mutate} />
      <ClearRecords data={data} mutate={mutate} />
    </div>
  );
}

function Passphrase({
  after,
  label,
  id,
}: {
  after: string;
  label: string;
  id: string;
}) {
  return (
    <Field label={label} hint={after} required>
      {(binding) => (
        <input
          {...binding}
          name="passphrase"
          type="password"
          class="ui-input"
          autoComplete="off"
          required
          maxLength={1024}
          data-testid={id}
        />
      )}
    </Field>
  );
}

function BackupExport({ mutate }: Pick<Props, "mutate">) {
  const [format, setFormat] = useState<ExportFormat>("encrypted");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      class="tracker-panel tracker-stack"
      data-testid="backup-export-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const passphrase = String(fields.get("passphrase") ?? "");
        if (
          format === "encrypted" &&
          ([...passphrase].length < MINIMUM_BACKUP_PASSPHRASE_LENGTH ||
            !passphrase.trim())
        ) {
          setError(
            `Use at least ${MINIMUM_BACKUP_PASSPHRASE_LENGTH} characters for the backup password.`,
          );
          return;
        }
        setError("");
        setBusy(true);
        try {
          await mutate(
            async (repo) => {
              const stamp = new Date().toISOString();
              const backup = makeBackup(await repo.snapshot(), stamp);
              const filename = `talaan-${stamp.slice(0, 10)}`;
              switch (format) {
                case "encrypted":
                  downloadFile(
                    JSON.stringify(await encryptBackup(backup, passphrase)),
                    "application/json",
                    `${filename}.encrypted.json`,
                  );
                  break;
                case "json":
                  downloadFile(
                    serializeBackup(backup),
                    "application/json",
                    `${filename}.json`,
                  );
                  break;
                case "xlsx":
                  downloadFile(
                    await exportBackupXlsx(backup),
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    `${filename}.xlsx`,
                  );
                  break;
                case "csv":
                  downloadFile(
                    exportTransactionCsv(backup.data.transactions),
                    "text/csv;charset=utf-8",
                    `${filename}-transactions.csv`,
                  );
                  break;
              }
              if (format !== "csv") await repo.markBackupExported(stamp);
            },
            format === "csv"
              ? "Transaction CSV downloaded."
              : "Backup downloaded.",
          );
        } finally {
          form.reset();
          setBusy(false);
        }
      }}
    >
      <h2>Download a copy</h2>
      <p>
        Encrypted backups protect the downloaded file with a password. JSON,
        Excel, and CSV exports can be read by anyone with the file. Demo records
        are excluded.
      </p>
      <Field label="Export format">
        {(binding) => (
          <Select
            {...binding}
            value={format}
            disabled={busy}
            onChange={(event) => {
              setFormat(event.currentTarget.value as ExportFormat);
              setError("");
            }}
            data-testid="export-format"
          >
            {Object.entries(formats).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      {format === "encrypted" && (
        <Passphrase
          key={format}
          label="Backup password"
          id="export-passphrase"
          after={`Use at least ${MINIMUM_BACKUP_PASSPHRASE_LENGTH} characters. Keep it safe. There is no password reset.`}
        />
      )}
      {error && <p role="alert">{error}</p>}
      <div>
        <Button
          type="submit"
          variant="primary"
          disabled={busy}
          data-testid="export-backup"
        >
          Download backup
        </Button>
      </div>
    </form>
  );
}

function issuesList(issues: readonly ImportIssue[]) {
  return (
    <ul>
      {issues.map(({ row, field, message }, index) => (
        <li key={index}>
          {row !== undefined ? `Row ${row}: ` : ""}
          {field ? `${field}: ` : ""}
          {message}
        </li>
      ))}
    </ul>
  );
}

async function captureUndo(
  repository: TrackerRepository,
  data: TrackerData,
): Promise<TrackerAction> {
  const previous = await repository.snapshot();
  return async (repo) => {
    await repo.restore(previous);
    if (data.hasDemo) await repo.loadDemo();
    if (data.lastExportedAt) await repo.markBackupExported(data.lastExportedAt);
  };
}

function BackupImport({ data, mutate }: Props) {
  const [format, setFormat] = useState<ImportFormat>("json");
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [issues, setIssues] = useState<readonly ImportIssue[]>([]);
  const [preview, setPreview] = useState<Preview>();
  const [csv, setCsv] = useState<{
    source: string;
    headers: readonly string[];
  }>();
  const [mapping, setMapping] = useState<TransactionCsvMapping>({});
  const [ownExport, setOwnExport] = useState(false);
  const [confirm, setConfirm] = useState(false);

  function reset() {
    setError("");
    setIssues([]);
    setPreview(undefined);
    setCsv(undefined);
    setMapping({});
  }
  async function readFile(fields: FormData) {
    if (!file || file.size === 0 || file.size > maxFileBytes) {
      setError("Choose a non-empty backup file no larger than 25 MB.");
      return;
    }
    reset();
    setBusy(true);
    try {
      if (format === "csv") {
        const source = await file.text();
        const [headers] = readCsv(source);
        if (!headers?.length) throw new Error("missing header");
        setCsv({ source, headers });
        setMapping(suggestTransactionCsvMapping(headers));
      } else if (format === "legacy") {
        const result = await previewLegacyWorkbook(
          await file.arrayBuffer(),
          data.settings,
        );
        setIssues(result.issues);
        const parsed = result.rows[0];
        if (parsed)
          setPreview({
            type: "legacy",
            data: parsed,
            warnings: result.warnings,
          });
        else if (result.warnings?.length)
          setIssues([...result.warnings, ...result.issues]);
      } else {
        const backup =
          format === "encrypted"
            ? await decryptBackup(
                await file.text(),
                String(fields.get("passphrase") ?? ""),
              )
            : format === "xlsx"
              ? await parseBackupXlsx(await file.arrayBuffer())
              : parseBackup(await file.text());
        setPreview({ type: "replace", data: backup.data });
      }
    } catch {
      setError(
        format === "encrypted"
          ? "We couldn’t open this backup. Check the password and make sure this is an encrypted Talaan backup."
          : "We couldn’t read this file. Check the selected format and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function apply() {
    if (!preview) return;
    setBusy(true);
    let undo: TrackerAction | undefined;
    try {
      const ok = await mutate(
        async (repo) => {
          if (preview.type === "replace") {
            undo = await captureUndo(repo, data);
            await repo.restore(preview.data);
          } else if (preview.type === "legacy") {
            await repo.importLegacyWorkbook(preview.data);
          } else {
            await repo.importTransactions(preview.rows);
          }
        },
        preview.type === "replace" ? "Backup restored." : "Records imported.",
        preview.type === "replace"
          ? async (repo) => {
              if (undo) await undo(repo);
            }
          : undefined,
      );
      if (ok) reset();
    } finally {
      setConfirm(false);
      setBusy(false);
    }
  }

  return (
    <section class="tracker-panel tracker-stack">
      <h2>Restore or import a file</h2>
      <form
        class="tracker-stack"
        noValidate
        data-testid="backup-import-form"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const fields = new FormData(form);
          void readFile(fields).finally(() => {
            const password = form.querySelector<HTMLInputElement>(
              '[name="passphrase"]',
            );
            if (password) password.value = "";
          });
        }}
      >
        <div class="tracker-form-fields">
          <Field label="Import format">
            {(binding) => (
              <Select
                {...binding}
                value={format}
                disabled={busy}
                onChange={(event) => {
                  setFormat(event.currentTarget.value as ImportFormat);
                  setFile(undefined);
                  setOwnExport(false);
                  reset();
                }}
                data-testid="import-format"
              >
                <option value="json">{formats.json}</option>
                <option value="encrypted">{formats.encrypted}</option>
                <option value="xlsx">{formats.xlsx}</option>
                <option value="csv">{formats.csv}</option>
                <option value="legacy">Original Excel tracker</option>
              </Select>
            )}
          </Field>
          <Field label="Select file" required>
            {(binding) => (
              <input
                {...binding}
                key={format}
                type="file"
                class="ui-input"
                disabled={busy}
                accept={
                  format === "xlsx" || format === "legacy"
                    ? ".xlsx"
                    : format === "csv"
                      ? ".csv,text/csv"
                      : ".json,application/json"
                }
                onChange={(event) => {
                  setFile(event.currentTarget.files?.[0]);
                  reset();
                }}
                data-testid="import-file"
              />
            )}
          </Field>
          {format === "encrypted" && (
            <Passphrase
              label="Backup password"
              after="Enter the password used when this file was created."
              id="import-passphrase"
            />
          )}
        </div>
        <div>
          <Button type="submit" disabled={busy} data-testid="preview-import">
            Preview file
          </Button>
        </div>
      </form>
      {error && (
        <p role="alert" data-testid="import-error">
          {error}
        </p>
      )}
      {csv && (
        <form
          class="tracker-stack"
          data-testid="csv-mapping"
          onSubmit={(event) => {
            event.preventDefault();
            const parsed = previewTransactionCsv(
              csv.source,
              mapping,
              {
                accounts: data.accounts.filter(
                  ({ id }) => !data.demoIds.has(`accounts:${id}`),
                ),
                categories: data.settings.categories,
              },
              { talaanExport: ownExport },
            );
            setIssues(parsed.issues);
            setPreview(
              parsed.rows.length
                ? { type: "csv", rows: parsed.rows }
                : undefined,
            );
            setError(
              !parsed.rows.length && !parsed.issues.length
                ? "This CSV does not contain any transactions."
                : "",
            );
          }}
        >
          <h3>Map CSV columns</h3>
          <p>
            Map the fields to your file headers. Account and category values
            must match an existing name or ID.
          </p>
          <div class="tracker-form-fields">
            {TRANSACTION_CSV_COLUMNS.map((column) => (
              <Field key={column} label={column}>
                {(binding) => (
                  <Select
                    {...binding}
                    value={mapping[column] ?? ""}
                    onChange={(event) => {
                      const value = event.currentTarget.value;
                      setMapping({
                        ...mapping,
                        [column]: value === "" ? undefined : Number(value),
                      });
                      setIssues([]);
                      setPreview(undefined);
                    }}
                    data-testid={`map-${column.toLowerCase().replaceAll(" ", "-")}`}
                  >
                    <option value="">Not mapped</option>
                    {csv.headers.map((label, index) => (
                      <option key={index} value={index}>
                        {label || `Column ${index + 1}`}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            ))}
          </div>
          <Checkbox
            label="This CSV was exported by Talaan"
            checked={ownExport}
            onChange={(event) => {
              setOwnExport(event.currentTarget.checked);
              setPreview(undefined);
              setIssues([]);
            }}
          />
          <div>
            <Button
              type="submit"
              disabled={busy}
              data-testid="preview-csv-mapping"
            >
              Preview mapped rows
            </Button>
          </div>
        </form>
      )}
      {!!issues.length && (
        <div data-testid="import-issues">
          <h3>Check these issues before importing</h3>
          {issuesList(issues)}
          {format === "legacy" && (
            <p>
              If a category is missing, add the matching name in{" "}
              <a href="/app/settings/">Settings</a>, then preview this workbook
              again.
            </p>
          )}
        </div>
      )}
      {preview && (
        <div class="tracker-stack" data-testid="import-preview">
          <h3>Import preview</h3>
          {!!(preview.type !== "csv" && preview.warnings?.length) && (
            <div data-testid="import-warnings">
              {issuesList(preview.warnings)}
            </div>
          )}
          {preview.type === "csv" ? (
            <>
              <p>
                {preview.rows.length} transaction records are ready. Showing up
                to 12.
              </p>
              <Table
                caption="Mapped transaction sample"
                rows={preview.rows.slice(0, 12)}
                rowKey={(row) => row.id}
                columns={[
                  {
                    id: "date",
                    label: "Date",
                    cell: (row) => dateLabel(row.date, data.settings),
                  },
                  {
                    id: "text",
                    label: "Description",
                    rowHeader: true,
                    cell: (row) => row.description || "—",
                  },
                  {
                    id: "amount",
                    label: "Amount",
                    numeric: true,
                    cell: (row) => moneyLabel(row.amount, data.settings),
                  },
                ]}
              />
            </>
          ) : (
            <p>
              {preview.data.accounts.length} accounts,{" "}
              {preview.data.transactions.length} transactions,{" "}
              {preview.data.loans.length} loans, and{" "}
              {preview.data.budgets.length} budgets.
            </p>
          )}
          <div>
            <Button
              variant="primary"
              disabled={busy || !!issues.length}
              data-testid="apply-import"
              onClick={() => {
                if (preview.type === "replace") setConfirm(true);
                else void apply();
              }}
            >
              {preview.type === "replace"
                ? "Restore this backup"
                : "Import records"}
            </Button>
          </div>
        </div>
      )}
      <Dialog
        open={confirm}
        title="Replace tracker data?"
        description="Restoring replaces this browser’s tracker records and settings. Download a backup of your current data first if you need to keep it."
        onDismiss={() => {
          if (!busy) setConfirm(false);
        }}
      >
        <Button
          variant="primary"
          disabled={busy}
          data-testid="confirm-restore"
          onClick={() => void apply()}
        >
          Replace with backup
        </Button>
      </Dialog>
    </section>
  );
}

function ClearRecords({ data, mutate }: Props) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <section class="tracker-panel tracker-stack">
      <h2>Remove this browser’s data</h2>
      <p>
        Clearing the tracker removes its records, settings, and local backup
        history. Download a backup first if you want to keep a copy.
      </p>
      <div>
        <Button data-testid="clear-tracker" onClick={() => setConfirm(true)}>
          Clear tracker data
        </Button>
      </div>
      <Dialog
        open={confirm}
        title="Clear tracker data?"
        description="This removes the tracker data stored in this browser. Existing downloaded files stay where you saved them."
        onDismiss={() => {
          if (!busy) setConfirm(false);
        }}
      >
        <Button
          variant="primary"
          disabled={busy}
          data-testid="confirm-clear-tracker"
          onClick={() => {
            setBusy(true);
            let undo: TrackerAction | undefined;
            void mutate(
              async (repo) => {
                undo = await captureUndo(repo, data);
                await repo.clear();
              },
              "Tracker data cleared.",
              async (repo) => {
                if (undo) await undo(repo);
              },
            ).finally(() => {
              setBusy(false);
              setConfirm(false);
            });
          }}
        >
          Clear data
        </Button>
      </Dialog>
    </section>
  );
}
