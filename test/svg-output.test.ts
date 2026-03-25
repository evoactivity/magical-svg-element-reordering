import { execFileSync } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { describe, expect, it } from "vitest";
import { optimize } from "svgo";
import { svgoConfig } from "../scripts/svgo.ts";

const root = resolve(import.meta.dirname, "..");

async function buildAndGetSprite(): Promise<string> {
  execFileSync("npx", ["vite", "build"], {
    cwd: root,
    stdio: "pipe",
  });

  const assetsDir = resolve(root, "dist/assets");
  const files = await readdir(assetsDir);
  const spriteFile = files.find((f) => f.endsWith(".svg"));

  if (!spriteFile) {
    throw new Error("No sprite SVG found in dist/assets/");
  }

  return readFile(join(assetsDir, spriteFile), "utf-8");
}

async function optimizeSvgDirectly(): Promise<string> {
  const svgPath = resolve(root, "src/test.svg");
  const svgContent = await readFile(svgPath, "utf-8");
  const result = optimize(svgContent, svgoConfig);
  return result.data;
}

/**
 * Extract the inner content of the first <symbol> element from a sprite SVG.
 * Strips the wrapping <symbol ...> and </symbol> tags.
 */
function extractSymbolContent(spriteSvg: string): string {
  const symbolMatch = spriteSvg.match(/<symbol[^>]*>([\s\S]*?)<\/symbol>/);
  if (!symbolMatch) {
    throw new Error("No <symbol> found in sprite SVG");
  }
  return symbolMatch[1].trim();
}

/**
 * Extract the inner content of the root <svg> element.
 * Strips the wrapping <svg ...> and </svg> tags.
 */
function extractSvgContent(svg: string): string {
  const svgMatch = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
  if (!svgMatch) {
    throw new Error("No <svg> found in SVG output");
  }
  return svgMatch[1].trim();
}

describe("SVG inline styles", () => {
  it("magical-svg sprite symbol content should match direct svgo output", async () => {
    const [spriteSvg, directSvg] = await Promise.all([
      buildAndGetSprite(),
      optimizeSvgDirectly(),
    ]);

    const spriteContent = extractSymbolContent(spriteSvg);
    const directContent = extractSvgContent(directSvg);

    expect(spriteContent).toBe(directContent);
  }, 30_000);
});
