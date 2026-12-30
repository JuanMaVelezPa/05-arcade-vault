import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Same "@/*" alias as tsconfig.json
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  // Unit tests are *.test.ts; Playwright owns e2e/*.spec.ts
  test: { include: ["{app,components,lib}/**/*.test.ts"] },
});
