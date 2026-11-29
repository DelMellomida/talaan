import type { ComponentType } from "preact";

const modules = import.meta.glob<{ DesignPreview: ComponentType }>(
  "../ui/DesignPreview.tsx",
  { eager: true },
);
const DesignPreview = modules["../ui/DesignPreview.tsx"]?.DesignPreview;

export default function PreviewIsland() {
  if (DesignPreview) return <DesignPreview />;
  return (
    <>
      <h1>Design preview</h1>
      <p>
        Component examples will appear here when the Design System preview is
        available.
      </p>
    </>
  );
}
