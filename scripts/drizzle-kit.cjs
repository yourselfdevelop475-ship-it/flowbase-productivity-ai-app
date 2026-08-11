#!/usr/bin/env node

if (process.platform === "win32" && typeof process.geteuid !== "function") {
  process.geteuid = () => process.env.USERNAME || process.env.USER || "user";
}

require("../node_modules/drizzle-kit/bin.cjs");
