import vue from "@vitejs/plugin-vue";
import dotenv from "dotenv";
import path from "path";
import { defineConfig } from "vite";

const mode = process.env.NODE_ENV || "development";
let envPath = ".env.development";
if (mode === "production") {
  envPath = ".env.production";
}

dotenv.config({ path: envPath });

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/assets/styles/variables.scss" as *;`,
      },
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
      "/api/detection/camera": {
        target: "ws://localhost:8000",
        ws: true,
        changeOrigin: true,
      },
      "/ws": {
        target: "ws://localhost:8000/ws",
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
