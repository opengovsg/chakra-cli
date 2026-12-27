#!/usr/bin/env node
import { writeFileSync } from "node:fs"
import { parseArgs } from "node:util"
import {
  createThemeTypingsInterface,
  type TypingsTemplate,
} from "./create-theme-typings-interface.ts"
import { loadTheme } from "./load-theme.ts"
import { resolveOutputPath } from "./resolve-output-path.ts"

const usage = `Usage: chakra-cli tokens [options] <source>

Generate theme typings for Chakra UI v2 from a theme file.

Options:
  --out <path>              output file (default: the typings file in the
                            nearest installed @chakra-ui/styled-system)
  --template <template>     "default" or "augmentation" (default: "default")
  --strict-component-types  generate strict types for props variant and size
  --strict-token-types      generate strict types for theme tokens
                            (e.g. color, spacing)
  -h, --help                display this help

Example:
  $ chakra-cli tokens theme.ts
`

const isTemplate = (value: string): value is TypingsTemplate =>
  value === "default" || value === "augmentation"

function parse() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: "string" },
      template: { type: "string", default: "default" },
      "strict-component-types": { type: "boolean" },
      "strict-token-types": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  })
  const { template } = values
  const [command, source, ...rest] = positionals

  if (values.help) return undefined

  if (command !== "tokens" || !source || rest.length) {
    throw new Error("Expected `tokens` and one theme file")
  }
  if (!isTemplate(template)) {
    throw new Error(`Unknown template "${template}"`)
  }
  return { ...values, template, source }
}

async function main() {
  let options: ReturnType<typeof parse>
  try {
    options = parse()
  } catch (error) {
    throw new Error(`${(error as Error).message}\n\n${usage}`)
  }

  if (!options) {
    process.stdout.write(usage)
    return
  }

  // Status messages go to stderr
  console.error("Generating theme typings")
  const outPath = resolveOutputPath(options.out)
  const theme = await loadTheme(options.source)
  const typings = createThemeTypingsInterface(theme, {
    strictComponentTypes: options["strict-component-types"],
    strictTokenTypes: options["strict-token-types"],
    template: options.template,
  })
  writeFileSync(outPath, typings)
  console.error(`Wrote ${outPath}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
