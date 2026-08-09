import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: false,
    testTimeout: 20000,
    hookTimeout: 20000,
    // Integration tests hit a real (dev) MongoDB + Redis — never parallelize
    // across files/workers or the shared tenant fixtures could race.
    fileParallelism: false,
  },
});
