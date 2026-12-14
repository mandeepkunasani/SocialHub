import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, /api and /uploads are forwarded to the backend on port 8000.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": { target: "http://localhost:8000", changeOrigin: true },
      "/uploads": { target: "http://localhost:8000", changeOrigin: true },
    },
  },
});
