import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { localToday } from "../../app/format";
import { screenPath, screens, type Screen } from "../../app/routes";
import {
  openTracker,
  readTracker,
  requestPersistentStorage,
  type Mutate,
  type PersistenceStatus,
  type TrackerAction,
  type TrackerData,
} from "../../app/storage";
import { Button, EmptyState, Skeleton, Toast } from "../ui";
import { Accounts } from "./Accounts";
import { Dashboard } from "./Dashboard";
import { Transactions } from "./Transactions";

export default function TrackerApp({ screen }: { screen: Screen }) {
  const repository = useRef<ReturnType<typeof openTracker> | null>(null);
  const [data, setData] = useState<TrackerData>();
  const [connectionFailed, setConnectionFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<{
    message: string;
    undo?: TrackerAction;
  }>();
  const [failure, setFailure] = useState("");
  const [storage, setStorage] = useState<PersistenceStatus>();
  const changing = useRef(false);
  const today = localToday();
  const title = screens.find(([id]) => id === screen)![1];

  useEffect(() => {
    const active = openTracker();
    repository.current = active;
    let disposed = false;
    void readTracker(active)
      .then((loaded) => {
        if (!disposed) setData(loaded);
      })
      .catch(() => {
        if (!disposed) setConnectionFailed(true);
      });
    void requestPersistentStorage().then((status) => {
      if (!disposed) setStorage(status);
    });
    return () => {
      disposed = true;
      repository.current = null;
      active.close();
    };
  }, [attempt]);

  const mutate = useCallback<Mutate>(async (action, feedback, undo) => {
    const active = repository.current;
    if (!active || changing.current) return false;
    changing.current = true;
    setFailure("");
    let saved = false;
    try {
      await action(active);
      saved = true;
      setNotice({
        message: typeof feedback === "string" ? feedback : feedback(),
        undo,
      });
      setData(await readTracker(active));
      return true;
    } catch {
      setFailure(
        saved
          ? "Your change was saved. Reload the tracker to see the updated records."
          : "We couldn't save that change. Check the details and try again. If you are deleting an account, remove records linked to it first.",
      );
      if (!saved && !undo && feedback === "Change undone.") {
        setNotice((current) => (current?.undo ? current : undefined));
      }
      return saved;
    } finally {
      changing.current = false;
    }
  }, []);

  const reset = () => {
    setConnectionFailed(false);
    setFailure("");
    setData(undefined);
    setAttempt((value) => value + 1);
  };

  return (
    <div class="tracker" data-theme={data?.settings.theme ?? "system"}>
      <header class="tracker-header">
        <h1>{title}</h1>
        <nav class="tracker-nav" aria-label="Tracker screens">
          {screens.map(([id, label]) => (
            <a
              key={id}
              href={screenPath(id)}
              aria-current={id === screen ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <p>
          Records are saved in this browser. Clearing browser data removes them
          unless you have a backup.
        </p>
      </header>
      {connectionFailed ? (
        <section class="tracker-panel">
          <EmptyState
            title="We couldn’t open the tracker"
            description="Check your browser's storage permissions and try again."
            action={<Button onClick={reset}>Try again</Button>}
          />
        </section>
      ) : !data ? (
        <section class="tracker-panel">
          <Skeleton label="Opening your tracker" />
        </section>
      ) : (
        <>
          {data.hasDemo && (
            <section
              class="tracker-panel tracker-actions"
              aria-label="Demo data"
            >
              <span>
                Demo records are visible. They are excluded from your backups.
              </span>
              <Button
                data-testid="clear-demo"
                onClick={() =>
                  void mutate(
                    (repo) => repo.clearDemo(),
                    "Demo data cleared.",
                    (repo) => repo.loadDemo(),
                  )
                }
              >
                Clear demo data
              </Button>
            </section>
          )}
          {failure && (
            <div class="tracker-panel" role="alert">
              {failure}
            </div>
          )}
          {screen === "dashboard" ? (
            <Dashboard data={data} today={today} mutate={mutate} />
          ) : screen === "accounts" ? (
            <Accounts data={data} today={today} mutate={mutate} />
          ) : screen === "transactions" ? (
            <Transactions data={data} today={today} mutate={mutate} />
          ) : (
            <section class="tracker-panel">
              <EmptyState
                title={`${title} is being assembled`}
                description="This screen is not available in this build yet."
              />
              {screen === "backup" && storage === "persisted" && (
                <p>Persistent browser storage was granted.</p>
              )}
            </section>
          )}
        </>
      )}
      <Toast
        message={notice?.message ?? ""}
        onDismiss={() => setNotice(undefined)}
        onUndo={
          notice?.undo
            ? () => {
                void mutate(notice.undo!, "Change undone.");
              }
            : undefined
        }
      />
    </div>
  );
}
