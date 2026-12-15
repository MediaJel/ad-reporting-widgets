import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react({ fastRefresh: false })],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: "dist/cdn",
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: "src/index.ts",
      name: "MediajelWidgets",
      formats: ["iife"],
      fileName: "mediajel-widgets.global",
      cssFileName: "mediajel-widgets",
    },
  },
});
