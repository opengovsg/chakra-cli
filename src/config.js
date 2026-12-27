/**
 * Theme keys to generate types for
 * - maxScanDepth: how many levels to read, e.g. `gray.500` is 2 (default: 3)
 * - filter: which extracted values to keep
 * - flatMap: maps each extracted value to one or more values
 */
export const themeKeyConfiguration = [
  { key: "blur" },
  { key: "borders" },
  { key: "borderStyles" },
  { key: "borderWidths" },
  { key: "breakpoints", filter: (value) => Number.isNaN(Number(value)) },
  { key: "colors", maxScanDepth: 3 },
  { key: "fonts" },
  { key: "fontSizes" },
  { key: "fontWeights" },
  { key: "letterSpacings" },
  { key: "lineHeights" },
  { key: "radii" },
  { key: "shadows" },
  { key: "sizes", maxScanDepth: 2 },
  { key: "space", flatMap: (value) => [value, `-${value}`] },
  { key: "transition" },
  { key: "zIndices" },
  { key: "conditions", flatMap: (value) => [`_${value}`] },
]
