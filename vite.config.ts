import { defineConfig } from "vite";

/** XamPy : Python (Pyodide) dans un worker, contenu statique — publiable sur GitHub Pages. */
export default defineConfig({
  publicDir: "public",
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  worker: { format: "es" },
  build: { target: "es2022", sourcemap: false, chunkSizeWarningLimit: 900 },
  server: { port: 5176, strictPort: true },
});
