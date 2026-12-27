import fs from "node:fs"
import path from "node:path"

const themeTypings = path.join(
  "node_modules",
  "@chakra-ui",
  "styled-system",
  "dist",
  "types",
  "theming.types.d.ts",
)

/**
 * Resolve the given path, or find the typings file to overwrite in the nearest
 * installed @chakra-ui/styled-system, looking upwards from the current directory
 */
export function resolveOutputPath(out?: string, cwd = process.cwd()): string {
  if (out) return path.resolve(cwd, out)

  for (let dir = cwd; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, themeTypings)
    if (fs.existsSync(candidate)) return candidate
    if (dir === path.dirname(dir)) break
  }

  throw new Error(
    "Could not find @chakra-ui/styled-system in node_modules. Please provide `--out` parameter.",
  )
}
