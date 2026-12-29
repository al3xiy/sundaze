import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "electron-vite"
import type { Plugin } from "vite"

const root = import.meta.dirname
const sharedAlias = {
  "@shared": resolve(root, "src/shared"),
}

/** Injects a strict CSP in production and a dev-friendly one for Vite HMR. */
function contentSecurityPolicy(): Plugin {
  return {
    name: "sundaze:content-security-policy",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const isDev = Boolean(ctx.server)
        const policy = isDev
          ? [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data:",
              "img-src 'self' data: blob: sundaze:",
              "media-src 'self' sundaze: blob:",
              "connect-src 'self' sundaze: http://localhost:* ws://localhost:* http://127.0.0.1:* ws://127.0.0.1:*",
            ].join("; ")
          : [
              "default-src 'self'",
              "script-src 'self'",
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data:",
              "img-src 'self' data: blob: sundaze:",
              "media-src 'self' sundaze: blob:",
              "connect-src 'self' sundaze:",
              "object-src 'none'",
              "base-uri 'none'",
              "form-action 'none'",
              "frame-ancestors 'none'",
            ].join("; ")

        return html.replace("%SUNDAZE_CSP%", policy)
      },
    },
  }
}

export default defineConfig({
  main: {
    resolve: { alias: sharedAlias },
    build: {
      // music-metadata is ESM-only, so bundle it into the main process output.
      externalizeDeps: { exclude: ["music-metadata"] },
    },
  },
  preload: {
    resolve: { alias: sharedAlias },
    build: {
      // A sandboxed preload can only require "electron"; bundle everything else.
      externalizeDeps: false,
    },
  },
  renderer: {
    resolve: {
      alias: {
        "@": resolve(root, "src/renderer/src"),
        ...sharedAlias,
      },
    },
    plugins: [contentSecurityPolicy(), react(), tailwindcss()],
  },
})
