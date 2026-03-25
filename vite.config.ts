/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import magicalSvg from "vite-plugin-magical-svg";

export default defineConfig({
  plugins: [
    magicalSvg({
      target: "dom",
    }),
  ],
  test: {
    environment: "node",
  },
});
