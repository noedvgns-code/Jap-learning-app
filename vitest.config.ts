import { defineConfig } from "vitest/config";

// À part de vite.config.ts, dont la racine est app/ : les tests sont dans tests/.
export default defineConfig({ test: { include: ["tests/**/*.test.ts"] } });
