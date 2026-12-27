import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { after, before, describe, it } from "node:test"
import { fileURLToPath } from "node:url"

const bin = fileURLToPath(new URL("../dist/cli.js", import.meta.url))
let dir: string

const write = (file: string, content: string) => {
  const target = path.join(dir, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
  return target
}
const read = (file: string) => fs.readFileSync(path.join(dir, file), "utf8")
const run = (args: string[], cwd = dir) =>
  spawnSync(process.execPath, [bin, ...args], { cwd, encoding: "utf8" })

describe("chakra-cli", () => {
  before(() => {
    dir = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), "chakra-cli-test-")),
    )
    write("colors.ts", `export const colors: object = { brand: "red" }`)
    write(
      "theme.ts",
      `import { colors } from "./colors"\nexport const theme = { colors }`,
    )
    write("default.ts", `export default { colors: { fromDefault: "red" } }`)
    write("common.cjs", `module.exports = { colors: { fromCjs: "red" } }`)
    write("throws.ts", `throw new Error("theme went wrong")`)
    write("bad-import.ts", `import "./nope"`)
  })
  after(() => fs.rmSync(dir, { recursive: true }))

  it("loads named, default and CommonJS exports", () => {
    for (const [file, color] of [
      ["theme.ts", "brand"],
      ["default.ts", "fromDefault"],
      ["common.cjs", "fromCjs"],
    ]) {
      const result = run(["tokens", file, "--out", "out.d.ts"])
      assert.equal(result.status, 0, result.stderr)
      assert.equal(result.stdout, "")
      assert.ok(read("out.d.ts").includes(`colors: "${color}" |`))
    }
  })

  it("passes options through", () => {
    const args = "--strict-token-types --template augmentation --out=opts.d.ts"
    const result = run(["tokens", "theme.ts", ...args.split(" ")])
    assert.equal(result.status, 0, result.stderr)
    assert.match(read("opts.d.ts"), /CustomThemeTypings/)
    assert.match(read("opts.d.ts"), /colors: "brand";/)
  })

  it("overwrites the nearest installed styled-system typings", () => {
    const typings =
      "node_modules/@chakra-ui/styled-system/dist/types/theming.types.d.ts"
    write(typings, "root")
    write(`apps/web/${typings}`, "nearest")
    fs.mkdirSync(path.join(dir, "apps/other/src"), { recursive: true })

    run(["tokens", "../../theme.ts"], path.join(dir, "apps/web"))
    assert.match(read(`apps/web/${typings}`), /ThemeTypings/)
    assert.equal(read(typings), "root")

    run(["tokens", "../../../theme.ts"], path.join(dir, "apps/other/src"))
    assert.match(read(typings), /ThemeTypings/)
  })

  it("prints help", () => {
    for (const args of [["--help"], ["tokens", "-h"]]) {
      const result = run(args)
      assert.equal(result.status, 0)
      assert.match(result.stdout, /^Usage: chakra-cli tokens/)
    }
  })

  it("fails with a message and writes nothing", () => {
    const cases: [string[], RegExp][] = [
      [[], /Expected `tokens`/],
      [["tokens"], /Expected `tokens`/],
      [["tokens", "theme.ts", "extra"], /Expected `tokens`/],
      [["tokens", "theme.ts", "--watch"], /Unknown option '--watch'/],
      [["tokens", "theme.ts", "--template", "x"], /Unknown template "x"/],
      [["tokens", "missing.ts"], /missing\.ts/],
      [["tokens", "bad-import.ts"], /Could not resolve "\.\/nope"/],
      [["tokens", "throws.ts"], /theme went wrong/],
    ]
    for (const [args, message] of cases) {
      const result = run([...args, "--out", "failed.d.ts"])
      assert.equal(result.status, 1, args.join(" "))
      assert.match(result.stderr, message)
      assert.equal(fs.existsSync(path.join(dir, "failed.d.ts")), false)
    }
  })
})
