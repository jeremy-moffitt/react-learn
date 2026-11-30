import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    coverage: {
      provider: "v8",
      reportsDirectory: "./coverage",
      include: ["src/App.jsx", "src/lessons.js"],
      reporter: ["text", "html"],
    },
  },
});
