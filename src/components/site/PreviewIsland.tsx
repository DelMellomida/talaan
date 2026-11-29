import { Fragment, h, type ComponentType } from "preact";

const modules = import.meta.glob<{ DesignPreview: ComponentType }>(
  "../ui/DesignPreview.tsx",
  { eager: true },
);
const DesignPreview = modules["../ui/DesignPreview.tsx"]?.DesignPreview;

export default function PreviewIsland() {
  if (DesignPreview) return h(DesignPreview, {});
  return h(
    Fragment,
    null,
    h("h1", null, "Design preview"),
    h(
      "p",
      null,
      "Component examples will appear here when the Design System preview is available.",
    ),
  );
}
