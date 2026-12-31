/** @file Bundle the cards into the one script that the integration serves. */

import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // Home Assistant loads the script from the integration's folder, so the build is committed
    outDir: "../custom_components/fertility_chart/frontend",
    emptyOutDir: true,
    target: "baseline-widely-available",
    lib: {
      entry: "src/main.ts",
      formats: ["es"],
      fileName: () => "fertility-chart.js",
    },
  },
});
