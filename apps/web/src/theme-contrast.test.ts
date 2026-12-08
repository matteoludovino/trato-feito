import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Every text colour the interface puts on a background must reach WCAG AA for normal text (4.5:1),
 * and form field borders 3:1. The values are read from globals.css itself, so changing a token
 * re-checks it.
 */

const css = readFileSync(new URL("./app/globals.css", import.meta.url), "utf8");
const root = css.slice(css.indexOf(":root {"), css.indexOf("\n}", css.indexOf(":root {")));
const theme = Object.fromEntries(
  [...root.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1]!, m[2]!]),
);

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(channels: number[]): number {
  const [r, g, b] = channels.map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: number[], b: number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

function token(name: string): number[] {
  expect(theme[name], `--${name}`).toBeDefined();
  return rgb(theme[name]!);
}

/** `top` at `alpha` opacity over `bottom`, as bg-primary/85 renders. */
function over(top: number[], alpha: number, bottom: number[]): number[] {
  return top.map((c, i) => c * alpha + bottom[i]! * (1 - alpha));
}

const SURFACES = ["background", "surface", "surface-muted", "surface-strong"];
const TONES = ["success", "warning", "danger", "info"];

/** [text, background] token pairs the components actually use. */
const PAIRS: [string, string][] = [
  ...["foreground", "foreground-soft", "muted", "accent"].flatMap((text) =>
    SURFACES.map((bg): [string, string] => [text, bg]),
  ),
  ["primary-foreground", "primary"],
  ["primary-foreground", "primary-hover"],
  ["primary-soft-foreground", "primary-soft"],
  ["foreground", "primary-soft"],
  ["muted", "primary-soft"],
  ["held-foreground", "held"],
  ["held-soft-foreground", "held-soft"],
  ...TONES.map((t): [string, string] => [t, `${t}-soft`]),
  ...TONES.map((t): [string, string] => [t, "surface"]),
];

describe("theme contrast", () => {
  it.each(PAIRS)("%s on %s reaches 4.5:1", (text, background) => {
    expect(contrast(token(text), token(background))).toBeGreaterThanOrEqual(4.5);
  });

  it("a message still being sent (bg-primary/85) keeps its text readable", () => {
    const bubble = over(token("primary"), 0.85, token("surface"));
    expect(contrast(token("primary-foreground"), bubble)).toBeGreaterThanOrEqual(4.5);
  });

  it("secondary text in the demo band (text-primary-foreground/85 on primary) stays readable", () => {
    const text = over(token("primary-foreground"), 0.85, token("primary"));
    expect(contrast(text, token("primary"))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["surface", "background"])("form field borders reach 3:1 on %s", (background) => {
    expect(contrast(token("border-strong"), token(background))).toBeGreaterThanOrEqual(3);
  });
});
