import type { ComponentChildren } from "preact";
import { useEffect, useId, useRef } from "preact/hooks";
import { Button } from "./controls";

type DialogProps = {
  open: boolean;
  title: string;
  description?: string;
  onDismiss: () => void;
  children: ComponentChildren;
};

export function Dialog({
  open,
  title,
  description,
  onDismiss,
  children,
}: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      class="ui-dialog"
      aria-labelledby={heading}
      aria-describedby={description ? `${heading}-description` : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClose={() => {
        if (open) onDismiss();
      }}
    >
      <div class="ui-dialog-body">
        <header class="ui-stack">
          <h2 id={heading}>{title}</h2>
          {description && <p id={`${heading}-description`}>{description}</p>}
        </header>
        {children}
        <footer>
          <Button onClick={onDismiss}>Close</Button>
        </footer>
      </div>
    </dialog>
  );
}
