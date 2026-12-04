import { fileURLToPath } from "node:url";

import { defineConfig, lazyPlugins } from "vite-plus";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

const config = defineConfig({
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  resolve: { tsconfigPaths: true },
  plugins: lazyPlugins(() => [
    devtools(),
    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      experimental: { tasks: true },
      tasks: {
        "transfers:check": {
          handler: fileURLToPath(new URL("./src/tasks/check-transfers.ts", import.meta.url)),
        },
        "reconcile:daily": {
          handler: fileURLToPath(new URL("./src/tasks/reconcile-daily.ts", import.meta.url)),
        },
      },
      scheduledTasks: {
        "*/30 * * * * *": "transfers:check",
        "0 30 0 * * *": "reconcile:daily",
      },
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ]),
  server: { allowedHosts: ["italicize-dynamic-harness.ngrok-free.dev"] },
});

export default config;
