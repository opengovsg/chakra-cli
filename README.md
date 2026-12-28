# @opengovsg/chakra-cli

Generates TypeScript types for a custom Chakra UI v2 theme, so that editors can
autocomplete your theme's tokens and variants.

This is a stripped-down fork of
[`@chakra-ui/cli`](https://github.com/chakra-ui/chakra-ui/tree/v2/packages/cli)
v2. Its only direct dependency is `esbuild`.

## Usage

```sh
chakra-cli tokens <path/to/your/theme.(js|ts)>
```

The theme file can export the theme as `default` or as `theme`.

| Option                     | What it does                                                                                        |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `--out <path>`             | Output file. By default, overwrites the typings in the nearest installed `@chakra-ui/styled-system` |
| `--template <template>`    | `default` or `augmentation`                                                                         |
| `--strict-component-types` | Generates strict types for the `variant` and `size` props                                           |
| `--strict-token-types`     | Generates strict types for theme tokens, such as colours and spacing                                |

The default output is inside `node_modules`, so run the command again after each
install:

```json
"scripts": {
  "gen:theme-typings": "chakra-cli tokens src/theme/index.ts",
  "postinstall": "npm run gen:theme-typings"
}
```

## Differences from `@chakra-ui/cli` 2.5.8

- `--watch` is removed.
- The output isn't formatted, and `--no-format` is removed. The types are the
  same as those from `@chakra-ui/cli` with `--no-format`.
- Any failure exits with code 1. Before, some failures, such as an output file
  that can't be written, exited with code 0.
- The default output is always the nearest `@chakra-ui/styled-system`, looking
  upwards from the current directory. Before, some parent directories were
  checked first.
- There is no banner, spinner or update notice.
- There is no JavaScript API, only the command.
- It needs Node 22 or later.

## Development

Needs Node 22 or later, and pnpm. The source is plain JavaScript, so there is no
build step.

```sh
pnpm install
pnpm test
```

## Licence

[MIT](LICENSE). Based on work by Tim Kolberger, Segun Adebayo and the Chakra UI
contributors.
