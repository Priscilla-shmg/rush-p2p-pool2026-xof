import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3001",
    },
    // SPA fallback — toutes les routes renvoient vers index.html
    historyApiFallback: true,
  },
  build: {
    outDir: "dist",
  },
});
