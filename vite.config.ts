import { defineConfig } from "vite";
import { sitePages } from "./build/site-pages.ts";

// The build is plain static files, so any host can serve them
export default defineConfig(async () => ({
  root: "src",
  appType: "mpa" as const, // Missing pages return a 404 instead of the home page
  plugins: [await sitePages()],
  build: {
    outDir: "../dist",
    emptyOutDir: true, // Vite only clears folders outside the root when told to
  },
}));
