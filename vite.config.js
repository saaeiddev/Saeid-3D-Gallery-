import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/Saeid-3D-Gallery-/",
  build: {
    outDir: "dist",
    sourcemap: false,
    target: "es2022"
  }
});