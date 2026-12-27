const AutoCompleteStringType = "(string & {})"

const wrapWithQuotes = (value) => `"${value}"`

export function printUnionType(values, strict = false) {
  if (!values.length) {
    return strict ? "never" : AutoCompleteStringType
  }

  return values
    .map(wrapWithQuotes)
    .concat(strict ? [] : [AutoCompleteStringType])
    .join(" | ")
}
