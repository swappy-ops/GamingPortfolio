import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages project site: /GamingPortfolio/. Override with VITE_BASE for
  // local root preview if needed.
  base: process.env.VITE_BASE ?? "/GamingPortfolio/",
  plugins: [react()],
  server: { port: 5173, host: true },
});
