import base from "./playwright.config";
import { defineConfig } from "@playwright/test";
export default defineConfig({ ...base, testDir: "./tests/provider", outputDir: "/tmp/personal-digital-hq-provider" });
