import type { ComponentChildren } from "preact";
import { useId, useState } from "preact/hooks";
import { Button } from "./controls";
import { EmptyState, Skeleton } from "./feedback";

export function DataTableToggle({
  showing,
  controls,
  onToggle,
}: {
  showing: boolean;
  controls: string;
  onToggle: () => void;
}) {
  return (
    <Button
      variant="quiet"
      aria-expanded={showing}
      aria-controls={controls}
      onClick={onToggle}
    >
      {showing ? "Hide data table" : "Show data table"}
    </Button>
  );
}

type ChartState =
  | { state: "loading" }
  | { state: "empty"; message: string }
  | { state: "ready"; chart: ComponentChildren; table: ComponentChildren };

export function ChartShell({
  title,
  summary,
  ...data
}: { title: string; summary: string } & ChartState) {
  const titleId = useId();
  const tableId = useId();
  const [showTable, setShowTable] = useState(false);
  return (
    <section class="ui-chart ui-stack" aria-labelledby={titleId}>
      <h3 id={titleId}>{title}</h3>
      <p>{summary}</p>
      {data.state === "loading" && <Skeleton label={`Loading ${title}`} />}
      {data.state === "empty" && (
        <EmptyState title="Nothing to chart yet" description={data.message} />
      )}
      {data.state === "ready" && (
        <>
          <div class="ui-chart-visual" aria-hidden="true">
            {data.chart}
          </div>
          <div>
            <DataTableToggle
              controls={tableId}
              showing={showTable}
              onToggle={() => setShowTable(!showTable)}
            />
          </div>
          <div id={tableId} hidden={!showTable}>
            {data.table}
          </div>
        </>
      )}
    </section>
  );
}
