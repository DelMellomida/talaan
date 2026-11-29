import type { ComponentChildren, TargetedKeyboardEvent } from "preact";
import { useId, useState } from "preact/hooks";

export type Tab = {
  id: string;
  label: string;
  content: ComponentChildren;
  disabled?: boolean;
};

export function Tabs({
  label,
  tabs,
  initialId,
}: {
  label: string;
  tabs: readonly Tab[];
  initialId?: string;
}) {
  const id = useId();
  const [selected, setSelected] = useState(initialId);
  const enabled = tabs.filter((tab) => !tab.disabled);
  const active = enabled.find((tab) => tab.id === selected) ?? enabled[0];
  if (!active) return null;

  function navigate(
    event: TargetedKeyboardEvent<HTMLButtonElement>,
    current: Tab,
  ) {
    const index = enabled.indexOf(current);
    let next: Tab | undefined;
    switch (event.key) {
      case "ArrowRight":
        next = enabled[(index + 1) % enabled.length];
        break;
      case "ArrowLeft":
        next = enabled[(index - 1 + enabled.length) % enabled.length];
        break;
      case "Home":
        next = enabled[0];
        break;
      case "End":
        next = enabled.at(-1);
        break;
      default:
        return;
    }
    if (!next) return;
    event.preventDefault();
    setSelected(next.id);
    event.currentTarget.ownerDocument
      .getElementById(`${id}-tab-${next.id}`)
      ?.focus();
  }

  return (
    <div class="ui-stack">
      <div class="ui-tab-list" role="tablist" aria-label={label}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`${id}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={tab === active}
            aria-controls={`${id}-panel-${tab.id}`}
            disabled={tab.disabled}
            tabIndex={tab === active ? 0 : -1}
            onClick={() => setSelected(tab.id)}
            onKeyDown={(event) => navigate(event, tab)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`${id}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tab.id}`}
          tabIndex={0}
          hidden={tab !== active}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
