import type { ComponentChildren } from "preact";
import { useId } from "preact/hooks";
import { Button } from "./controls";
import { Icon, type IconGlyph } from "./Icon";

type ToastProps = {
  message: string;
  onUndo?: () => void;
  onDismiss?: () => void;
};

/** Keep mounted for reliable announcements and clear the message to hide it. */
export function Toast({ message, onUndo, onDismiss }: ToastProps) {
  return (
    <div class={message ? "ui-toast" : undefined}>
      <div role="status" aria-atomic="true">
        {message}
      </div>
      {message && onUndo && <Button onClick={onUndo}>Undo</Button>}
      {message && onDismiss && (
        <Button variant="quiet" onClick={onDismiss}>
          Dismiss
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ComponentChildren;
}) {
  return (
    <div class="ui-empty ui-stack">
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}

export function Skeleton({
  label = "Loading",
  lines = 3,
}: {
  label?: string;
  lines?: number;
}) {
  return (
    <div class="ui-skeleton" role="status">
      <span class="visually-hidden">{label}</span>
      {Array.from(
        { length: Math.min(10, Math.max(1, Math.floor(lines))) },
        (_, i) => (
          <span key={i} aria-hidden="true" />
        ),
      )}
    </div>
  );
}

type BadgeProps =
  | { tone?: "neutral"; children: ComponentChildren; glyph?: IconGlyph }
  | {
      tone: "positive" | "negative" | "warning";
      children: ComponentChildren;
      glyph: IconGlyph;
    };

export function Badge({ tone = "neutral", children, glyph }: BadgeProps) {
  return (
    <span class={`ui-badge ui-badge--${tone}`}>
      {glyph && <Icon glyph={glyph} />}
      {tone === "positive" && <span aria-hidden="true">+</span>}
      {children}
    </span>
  );
}

export function ProgressBar({
  label,
  value,
  max = 100,
  valueText,
}: {
  label: string;
  value: number;
  max?: number;
  valueText: string;
}) {
  const id = useId();
  const upperLimit = Number.isFinite(max) && max > 0 ? max : 100;
  const progress = Number.isFinite(value)
    ? Math.min(upperLimit, Math.max(0, value))
    : 0;
  return (
    <div class="ui-progress ui-stack">
      <div>
        <label for={id}>{label}</label>
        <span class="money" aria-hidden="true">
          {valueText}
        </span>
      </div>
      <progress
        id={id}
        max={upperLimit}
        value={progress}
        aria-valuetext={valueText}
      />
    </div>
  );
}

export function HandmadeSlot() {
  return (
    <div class="ui-handmade" role="note">
      <p>
        Hand-made asset <strong>[NEEDS HUMAN]</strong>
      </p>
      <p class="ui-meta">TODO: Add the supplied artwork here.</p>
    </div>
  );
}
