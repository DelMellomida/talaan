const hexColor = /^#[\da-f]{6}$/i;

function luminance(color: string): number {
  if (!hexColor.test(color))
    throw new TypeError("Expected a six-digit hex color");
  const rgb = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!;
}

export function contrastRatio(first: string, second: string): number {
  const values = [luminance(first), luminance(second)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}

/** Returns a safe filled accent and label. Fixed theme tokens still represent links and status. */
export function checkAccent(color: string) {
  if (!hexColor.test(color)) return null;
  const options = ["#12161f", "#ffffff", "#000000"];
  const foreground = options.find(
    (candidate) => contrastRatio(color, candidate) >= 4.5,
  );
  if (!foreground) return null;
  return {
    background: color.toLowerCase(),
    foreground,
    ratio: contrastRatio(color, foreground),
  };
}
