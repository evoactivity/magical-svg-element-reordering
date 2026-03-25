import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { optimize, type Config } from "svgo";

export const svgoConfig: Config = {
  plugins: [
    {
      name: "preset-default",
      params: {
        overrides: {
          cleanupNumericValues: false,
          removeHiddenElems: false,
          removeUselessDefs: false,
          cleanupIds: {
            minify: false,
            remove: false,
          },
          convertPathData: false,
          inlineStyles: {
            onlyMatchedOnce: false,
          },
        },
      },
    },
    "removeTitle",
  ],
};

export async function optimiseSvg(inputPath: string, outputPath: string) {
  const svgContent = await readFile(inputPath, "utf-8");
  const outputDir = dirname(outputPath);

  if (!existsSync(outputDir)) {
    await mkdir(outputDir, { recursive: true });
  }

  const result = optimize(svgContent, svgoConfig);

  await writeFile(outputPath, result.data, "utf-8");
  console.log(`Optimized SVG saved to ${outputPath}`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1])) {
  optimiseSvg("src/test.svg", "out/test-optimized.svg").catch((err) => {
    console.error("Error optimizing SVG:", err);
  });
}
