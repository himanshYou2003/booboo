const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);

// Metro inlines public URLs. Keep cached transforms separate across deployments.
config.cacheVersion = JSON.stringify([
  config.cacheVersion,
  process.env.EXPO_PUBLIC_API_URL,
  process.env.EXPO_PUBLIC_SHARE_URL,
]);
module.exports = config;
