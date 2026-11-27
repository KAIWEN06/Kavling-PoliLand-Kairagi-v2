import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import svgr from "vite-plugin-svgr";
import path from "path";

export default defineConfig({
  // Vue hanya dipakai peta denah (src/denah), yang disalin dari aplikasi mobile.
  plugins: [react(), vue(), svgr()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  }
});
