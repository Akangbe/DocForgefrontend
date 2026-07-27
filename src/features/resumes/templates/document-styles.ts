/**
 * The printed sheet is always white paper, in light mode and dark mode alike,
 * so it uses its own fixed palette rather than the app's theme tokens. If it
 * inherited `--fg` the preview would invert with the UI and stop being a
 * truthful representation of what comes out of the printer.
 *
 * Values are tuned for laser output: the body sits near #2b3038 rather than
 * pure black, which prints as a solid, less-blotchy grey, and no tone is
 * lighter than #6b7280 so nothing disappears in greyscale.
 */
export const DOC = {
  ink: "#14161a",
  body: "#2b3038",
  muted: "#5b626e",
  faint: "#6b7280",
  rule: "#d9dde3",
  ruleStrong: "#b3b9c4",
  wash: "#f4f6f8",
} as const;
