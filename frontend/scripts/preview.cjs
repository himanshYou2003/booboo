// Expo exports use production mode. Pin this local smoke-test export to development.
process.env.BLOOM_LOCAL_PREVIEW = "1";
process.env.EXPO_NO_DOTENV = "1";
const fs = require("node:fs");
if (fs.existsSync(".env.development")) process.loadEnvFile(".env.development");
process.argv.splice(2, 0, "export", "--platform", "web");
require("expo/bin/cli");
