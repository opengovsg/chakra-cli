import { themeKeyConfiguration } from "./config.ts"
import { extractColorSchemeTypes } from "./extract-color-schemes.ts"
import {
  extractComponentTypes,
  printComponentTypes,
} from "./extract-component-types.ts"
import { extractPropertyKeys } from "./extract-property-keys.ts"
import {
  extractPropertyPaths,
  printUnionMap,
} from "./extract-property-paths.ts"
import { extractSemanticTokenKeys } from "./extract-semantic-token-keys.ts"
import { isObject } from "./is-object.ts"

export interface ThemeKeyOptions {
  /**
   * Property key in the theme object
   * @example colors
   */
  key: string
  /**
   * Maximum extraction level
   * @example
   * union: gray.500
   * level: 1---|2--|
   * @default 3
   */
  maxScanDepth?: number
  /**
   * Pass a function to filter extracted values
   * @example
   * Exclude numeric index values from `breakpoints`
   * @default () => true
   */
  filter?: (value: string) => boolean

  /**
   * Pass a function to flatMap extracted values
   * @default value => value
   */
  flatMap?: (value: string) => string | string[]
}

export type TypingsTemplate = "default" | "augmentation"

export interface CreateThemeTypingsInterfaceOptions {
  strictComponentTypes?: boolean
  strictTokenTypes?: boolean
  template?: TypingsTemplate
}

function applyThemeTypingTemplate(
  typingContent: string,
  template: TypingsTemplate,
) {
  switch (template) {
    case "augmentation":
      return `// regenerate by running
// chakra-cli tokens path/to/your/theme.(js|ts) --template augmentation --out path/to/this/file
import { BaseThemeTypings } from "@chakra-ui/styled-system";
declare module "@chakra-ui/styled-system" {
  export interface CustomThemeTypings extends BaseThemeTypings {
    ${typingContent}
  }
}
`
    case "default":
    default:
      return `// regenerate by running
// chakra-cli tokens path/to/your/theme.(js|ts)
import { BaseThemeTypings } from "./shared.types.js"
export interface ThemeTypings extends BaseThemeTypings {
  ${typingContent}
}
`
  }
}

export function createThemeTypingsInterface(
  theme: Record<string, unknown>,
  {
    strictComponentTypes = false,
    strictTokenTypes = false,
    template = "default",
  }: CreateThemeTypingsInterfaceOptions = {},
) {
  const unions = themeKeyConfiguration.reduce(
    (
      allUnions,
      { key, maxScanDepth, filter = () => true, flatMap = (value) => value },
    ) => {
      const target = theme[key]

      allUnions[key] = []

      if (isObject(target) || Array.isArray(target)) {
        allUnions[key] = extractPropertyPaths(target, maxScanDepth)
          .filter(filter)
          .flatMap(flatMap)
      }

      if (isObject(theme.semanticTokens)) {
        const semanticTokenKeys = extractSemanticTokenKeys(theme, key)
          .filter(filter)
          .flatMap(flatMap)

        allUnions[key].push(...semanticTokenKeys)
      }

      return allUnions
    },
    {} as Record<string, string[]>,
  )

  const textStyles = extractPropertyKeys(theme, "textStyles")
  const layerStyles = extractPropertyKeys(theme, "layerStyles")
  const colorSchemes = extractColorSchemeTypes(theme)
  const componentTypes = extractComponentTypes(theme)

  const typingContent = `${printUnionMap(
    { ...unions, textStyles, layerStyles, colorSchemes },
    (targetKey) => (targetKey === "conditions" ? true : strictTokenTypes),
  )}

  ${printComponentTypes(componentTypes, strictComponentTypes)}`

  return applyThemeTypingTemplate(typingContent, template)
}
