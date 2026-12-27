import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { createThemeTypingsInterface } from "./create-theme-typings-interface.ts"

const defaultRecord = {
  sm: "",
  md: "",
}

const smallTheme: Record<string, unknown> = {
  conditions: {
    open: '[data-state="open"]',
    closed: '[data-state="closed"]',
  },
  colors: {
    niceColor: "",
    suchWowColor: "",
    onlyColorSchemeColor: {
      50: "",
      100: "",
      200: "",
      300: "",
      400: "",
      500: "",
      600: "",
      700: "",
      800: "",
      900: "",
    },
    such: {
      deep: {
        color: "",
      },
    },
  },
  components: {
    Button: {
      variants: {
        extraordinary: {},
        awesome: {},
        unused: {},
      },
      sizes: {
        sm: "",
      },
    },
  },
  textStyles: {
    small: {
      fontSize: 16,
    },
    large: {
      fontSize: 64,
      fontWeight: "bold",
    },
  },
  layerStyles: {
    red: {
      background: "#ff0000",
    },
    blue: {
      background: "#0000ff",
    },
  },
  letterSpacings: defaultRecord,
  lineHeights: defaultRecord,
  fontWeights: defaultRecord,
  fonts: defaultRecord,
  fontSizes: defaultRecord,
  breakpoints: defaultRecord,
  zIndices: defaultRecord,
  radii: defaultRecord,
  sizes: defaultRecord,
  shadows: defaultRecord,
  space: defaultRecord,
  borders: defaultRecord,
  transition: defaultRecord,
  styles: {},
  config: {},
}

const line = (typings: string, key: string) =>
  typings
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.startsWith(`${key}: `))

describe("Theme typings", () => {
  it("should create typings for a theme", () => {
    assert.equal(
      createThemeTypingsInterface(smallTheme),
      `// regenerate by running
// chakra-cli tokens path/to/your/theme.(js|ts)
import { BaseThemeTypings } from "./shared.types.js"
export interface ThemeTypings extends BaseThemeTypings {
  blur: (string & {});
borders: "sm" | "md" | (string & {});
borderStyles: (string & {});
borderWidths: (string & {});
breakpoints: "sm" | "md" | (string & {});
colors: "niceColor" | "suchWowColor" | "onlyColorSchemeColor.50" | "onlyColorSchemeColor.100" | "onlyColorSchemeColor.200" | "onlyColorSchemeColor.300" | "onlyColorSchemeColor.400" | "onlyColorSchemeColor.500" | "onlyColorSchemeColor.600" | "onlyColorSchemeColor.700" | "onlyColorSchemeColor.800" | "onlyColorSchemeColor.900" | "such.deep.color" | (string & {});
colorSchemes: "onlyColorSchemeColor" | (string & {});
conditions: "_open" | "_closed";
fonts: "sm" | "md" | (string & {});
fontSizes: "sm" | "md" | (string & {});
fontWeights: "sm" | "md" | (string & {});
layerStyles: "red" | "blue" | (string & {});
letterSpacings: "sm" | "md" | (string & {});
lineHeights: "sm" | "md" | (string & {});
radii: "sm" | "md" | (string & {});
shadows: "sm" | "md" | (string & {});
sizes: "sm" | "md" | (string & {});
space: "sm" | "-sm" | "md" | "-md" | (string & {});
textStyles: "small" | "large" | (string & {});
transition: "sm" | "md" | (string & {});
zIndices: "sm" | "md" | (string & {});

  components: {
  Button: {
  sizes: "sm" | (string & {});
variants: "extraordinary" | "awesome" | "unused" | (string & {});
}  
}

}
`,
    )
  })

  it("should emit empty scales as loose type", () => {
    const typings = createThemeTypingsInterface({})
    assert.equal(line(typings, "colors"), "colors: (string & {});")
    assert.equal(line(typings, "conditions"), "conditions: never;")
  })

  it("should emit strict component types only", () => {
    const typings = createThemeTypingsInterface(smallTheme, {
      strictComponentTypes: true,
    })
    assert.equal(
      line(typings, "variants"),
      'variants: "extraordinary" | "awesome" | "unused";',
    )
    assert.equal(line(typings, "fonts"), 'fonts: "sm" | "md" | (string & {});')
  })

  it("should emit strict token types only", () => {
    const typings = createThemeTypingsInterface(smallTheme, {
      strictTokenTypes: true,
    })
    assert.equal(line(typings, "fonts"), 'fonts: "sm" | "md";')
    assert.equal(line(typings, "blur"), "blur: never;")
    assert.equal(
      line(typings, "variants"),
      'variants: "extraordinary" | "awesome" | "unused" | (string & {});',
    )
  })

  it("should include semantic tokens", () => {
    const typings = createThemeTypingsInterface({
      colors: { gray: { 50: "lightgray" } },
      semanticTokens: {
        colors: {
          text: { default: "gray.900", _dark: "gray.50" },
          background: { red: { default: "red.500", _dark: "red.400" } },
          "feedback.error": { default: "red.500" },
        },
      },
    })
    assert.equal(
      line(typings, "colors"),
      'colors: "gray.50" | "text" | "background.red" | "feedback.error" | (string & {});',
    )
  })

  it("should create typings for interface augmentation", () => {
    const typings = createThemeTypingsInterface(smallTheme, {
      template: "augmentation",
    })
    assert.match(typings, /^declare module "@chakra-ui\/styled-system" \{$/m)
    assert.match(
      typings,
      /export interface CustomThemeTypings extends BaseThemeTypings \{/,
    )
  })
})
