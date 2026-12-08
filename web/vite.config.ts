import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { ProxyOptions } from "vite";
import { defineConfig } from "vitest/config";

const apiTarget = "http://127.0.0.1:5174";

/** HTML navigations stay on the SPA; XHR/fetch still hit the API. */
const spaBypass: NonNullable<ProxyOptions["bypass"]> = (req) => {
  const accept = req.headers.accept ?? "";
  const mode = String(req.headers["sec-fetch-mode"] ?? "");
  const dest = String(req.headers["sec-fetch-dest"] ?? "");
  // Browsers send text/html (and often sec-fetch-mode=navigate) for document loads.
  // API clients send application/json or omit HTML — those stay proxied.
  if (
    accept.includes("text/html") ||
    mode === "navigate" ||
    dest === "document"
  ) {
    return "/index.html";
  }
};

function apiProxy(): ProxyOptions {
  return {
    target: apiTarget,
    changeOrigin: true,
    bypass: spaBypass,
  };
}

/**
 * Licensed Imagin customer for watermark-free photoreal studio CDN.
 * Prefer IMAGIN_STUDIO_CUSTOMER (bindable publish secret) over VITE_CAR_IMAGE_CUSTOMER.
 * Empty string → runtime uses free `customer=img` (photoreal, uniform white studio; may brand).
 */
function imaginStudioCustomer(): string {
  const fromBind = process.env.IMAGIN_STUDIO_CUSTOMER?.trim() ?? "";
  const fromVite = process.env.VITE_CAR_IMAGE_CUSTOMER?.trim() ?? "";
  const customer = fromBind || fromVite;
  if (!customer || customer === "img") return "";
  return customer;
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    "import.meta.env.VITE_CAR_IMAGE_CUSTOMER": JSON.stringify(imaginStudioCustomer()),
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    // Allow Cloudflare / localtunnel / localhost.run public hostnames
    allowedHosts: true,
    proxy: {
      "/auth": apiProxy(),
      "/cars": apiProxy(),
      "/favourites": apiProxy(),
      "/members": apiProxy(),
      "/leaderboard": apiProxy(),
      "/activity": apiProxy(),
      "/trade": apiProxy(),
      "/play": apiProxy(),
      "/reviews": apiProxy(),
      "/admin": apiProxy(),
      "/health": {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.tsx", "src/**/*.test.ts"],
  },
});
