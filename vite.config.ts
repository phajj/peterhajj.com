import { defineConfig } from "vite";

// The build is plain static files, so any host can serve them
export default defineConfig({
  root: "src",
  build: {
    outDir: "../dist",
    emptyOutDir: true, // Vite only clears folders outside the root when told to
  },
});
