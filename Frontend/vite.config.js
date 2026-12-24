import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Los componentes usan JSX en archivos .js, así que hay que indicarlo.
export default defineConfig({
  plugins: [react({ include: /\.js$/ })],
  esbuild: { loader: "jsx", include: /\.js$/, exclude: /node_modules/ },
  optimizeDeps: { esbuildOptions: { loader: { ".js": "jsx" } } },
  server: { port: 3000 },
  test: { environment: "jsdom" },
});
