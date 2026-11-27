import { defineProject } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

export default defineProject({
  test: {
    include: ["browser/**/*.spec.ts"],
    browser: {
      enabled: true,
      provider: playwright(),
      instances: [{ browser: "chromium", headless: true, viewport: { width: 320, height: 720 } }],
    },
  },
});
