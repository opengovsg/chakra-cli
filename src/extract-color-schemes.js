import { isColorHue } from "./is-color-hue.js"
import { isObject } from "./is-object.js"

/**
 * Extract color scheme names
 * by validating that every property of type ColorHue is in the object
 */
export function extractColorSchemeTypes(theme) {
  const { colors } = theme
  if (!isObject(colors)) {
    return []
  }

  return Object.entries(colors).reduce((acc, [colorName, colorValues]) => {
    if (isColorHue(colorValues)) {
      acc.push(colorName)
    }

    return acc
  }, [])
}
