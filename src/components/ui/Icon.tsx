import type { ComponentType, JSX } from "preact";

export type IconGlyph = ComponentType<{
  size?: number;
  strokeWidth?: number;
  "aria-hidden"?: "true";
  focusable?: "false";
}>;

export function Icon({ glyph: Glyph }: { glyph: IconGlyph }): JSX.Element {
  return (
    <Glyph size={20} strokeWidth={2} aria-hidden="true" focusable="false" />
  );
}
