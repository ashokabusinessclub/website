import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { staticPages } from "./scripts/static-pages";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), staticPages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  publicDir: "public",
  build: {
    // Not "assets": some browsers hold a year-long copy of the homepage under those
    // addresses, saved while a deploy was switching over. New addresses free them.
    assetsDir: "static",
  },
  server: {
    host: "127.0.0.1",
    port: 8080,
  },
});
