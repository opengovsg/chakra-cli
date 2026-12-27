import { isObject } from "./is-object.js"

/**
 * Extract textStyles keys
 */
export function extractPropertyKeys(theme, themePropertyName) {
  const themeProperty = theme[themePropertyName]
  if (!isObject(themeProperty)) {
    return []
  }

  return Object.keys(themeProperty)
}
