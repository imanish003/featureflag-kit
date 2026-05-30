/// <reference types="vitest/config" />
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// When launched through portless (optional dev path), `PORT` is injected and
// requests arrive over the HTTPS proxy at app.featureflag.localhost. Without
// it, this is all `undefined` and Vite behaves exactly as a plain `pnpm dev`.
// See README "Portless (optional)".
const portlessPort = process.env.PORT ? Number(process.env.PORT) : undefined;

export default defineConfig({
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: portlessPort,
    allowedHosts: [".localhost"],
    hmr: portlessPort ? { clientPort: 443, protocol: "wss" } : undefined,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
  },
});
