import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

// Output goes to build/ so the GitHub Pages workflow can deploy it as-is.
export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {outDir: "build"}
});
