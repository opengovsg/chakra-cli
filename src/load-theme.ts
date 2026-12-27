import { build } from "esbuild"
import { createRequire } from "node:module"
import path from "node:path"
import { compileFunction, constants } from "node:vm"

/**
 * Bundle a theme file with esbuild, so that TypeScript and ESM imports work,
 * then evaluate the bundle and return the theme it exports.
 */
export async function loadTheme(
  source: string,
): Promise<Record<string, unknown>> {
  const file = path.resolve(source)

  const { outputFiles } = await build({
    entryPoints: [file],
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs",
    mainFields: ["module", "main"],
    logLevel: "silent", // errors are thrown, and reported by the CLI
  })

  const evaluate = compileFunction(
    outputFiles[0].text,
    ["module", "exports", "require", "__filename", "__dirname"],
    {
      filename: file,
      importModuleDynamically: constants.USE_MAIN_CONTEXT_DEFAULT_LOADER,
    },
  )

  const module = { exports: {} as any }
  evaluate(
    module,
    module.exports,
    createRequire(file),
    file,
    path.dirname(file),
  )

  const { exports } = module
  return exports.default?.default ?? exports.default ?? exports.theme ?? exports
}
