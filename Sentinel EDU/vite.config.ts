// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

// Work around a plugin-ordering bug inside @lovable.dev/vite-tanstack-config's
// own defineConfig(): in dev, it constructs lovableAssetsProxyPlugin() — which
// reads process.env.LOVABLE_PREVIEW_HOST once, synchronously, at plugin-creation
// time — *before* it calls loadEnv() to populate process.env from .env. That
// leaves the proxy permanently believing the var is unset, so every
// /__l5e/assets-v1/* request 404s instead of forwarding to the Lovable CDN.
// Loading env ourselves here (at module top level, before defineConfig's
// returned config function ever runs) closes that gap.
Object.assign(process.env, loadEnv("development", process.cwd(), ""));

export default defineConfig({
  nitro: {
    preset: "vercel",
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
