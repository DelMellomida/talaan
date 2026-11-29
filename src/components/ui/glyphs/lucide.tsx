// Path data from lucide-static 1.84.0, licensed under ISC. See LICENSE.txt.
import type { JSX } from "preact";

type GlyphProps = {
  size?: number;
  strokeWidth?: number;
  "aria-hidden"?: "true";
  focusable?: "false";
};

function Glyph({
  size = 20,
  strokeWidth = 2,
  paths,
  ...props
}: GlyphProps & { paths: readonly string[] }): JSX.Element {
  return (
    <svg
      {...props}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={strokeWidth}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

export function PlusGlyph(props: GlyphProps) {
  return <Glyph {...props} paths={["M5 12h14", "M12 5v14"]} />;
}

export function MinusGlyph(props: GlyphProps) {
  return <Glyph {...props} paths={["M5 12h14"]} />;
}

export function AlertGlyph(props: GlyphProps) {
  return (
    <Glyph
      {...props}
      paths={[
        "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
        "M12 9v4",
        "M12 17h.01",
      ]}
    />
  );
}

export function ArrowUpGlyph(props: GlyphProps) {
  return <Glyph {...props} paths={["m5 12 7-7 7 7", "M12 19V5"]} />;
}

export function ArrowDownGlyph(props: GlyphProps) {
  return <Glyph {...props} paths={["M12 5v14", "m19 12-7 7-7-7"]} />;
}

export function SortGlyph(props: GlyphProps) {
  return <Glyph {...props} paths={["m7 15 5 5 5-5", "m7 9 5-5 5 5"]} />;
}
