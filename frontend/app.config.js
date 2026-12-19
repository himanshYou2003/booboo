function checkURL(name, value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      `Set ${name} to a deployed HTTPS URL before building BLOOM.`,
    );
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    /(^|\.)localhost$|^127\.|^0\.0\.0\.0$|^\[::1\]$|^10\.0\.2\.2$/i.test(
      url.hostname,
    )
  )
    throw new Error(
      `${name} must be a public HTTPS URL without credentials, query or fragment.`,
    );
  if (name === "EXPO_PUBLIC_API_URL" && /\/v1\/*$/.test(url.pathname))
    throw new Error(
      "Remove /v1 from EXPO_PUBLIC_API_URL. BLOOM adds it automatically.",
    );
}

module.exports = ({ config }) => {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.BLOOM_LOCAL_PREVIEW !== "1"
  ) {
    checkURL("EXPO_PUBLIC_API_URL", process.env.EXPO_PUBLIC_API_URL);
    if (process.env.EXPO_PUBLIC_SHARE_URL)
      checkURL("EXPO_PUBLIC_SHARE_URL", process.env.EXPO_PUBLIC_SHARE_URL);
  }
  return config;
};
