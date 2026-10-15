import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// The public cafe menu (see src/api/menu.js) and rooms (see
// src/api/roomsFeed.js) endpoints are served without any
// `Access-Control-Allow-Origin` header, so a browser cannot call them directly
// from another origin — the request would be blocked by CORS. Both the dev
// server and `vite preview` therefore proxy these paths same-origin to the API
// host, where CORS does not apply. The browser still requests the same
// endpoints, only through the local server.
const API_PROXY = {
  "/api/cafe": {
    target: "https://api.saharantechverse.com",
    changeOrigin: true,
    secure: true,
  },
  "/api/rooms": {
    target: "https://api.saharantechverse.com",
    changeOrigin: true,
    secure: true,
  },
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    proxy: API_PROXY,
  },
  preview: {
    port: 3000,
    strictPort: true,
    proxy: API_PROXY,
  },
});
