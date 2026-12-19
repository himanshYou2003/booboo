import React from "react";
import { Image, StyleSheet } from "react-native";
import { Asset } from "expo-asset";

// Metro gives each version of the artwork a distinct URL.
const lake = Asset.fromModule(
  require("../../../../assets/images/lake.jpg"),
).uri;
const cacheName = "bloom-home-art";

async function decode(response: Response) {
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("image/")
  )
    throw new Error("Lake image unavailable");
  const url = URL.createObjectURL(await response.blob());
  try {
    const image = new window.Image();
    image.src = url;
    await image.decode();
    return url;
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

async function loadLake() {
  if (!window.caches || !window.Image.prototype.decode) return lake;
  const cache = await caches.open(cacheName);
  const saved = await cache.match(lake);
  if (saved) {
    try {
      return await decode(saved);
    } catch {
      await cache.delete(lake);
    }
  }
  const response = await fetch(lake);
  const url = await decode(response.clone());
  // Cache only valid images. Storage limits must never block display.
  void cache
    .put(lake, response)
    .then(async () => {
      const current = new URL(lake, document.baseURI).href;
      for (const key of await cache.keys()) {
        if (key.url !== current) await cache.delete(key);
      }
    })
    .catch(() => {});
  return url;
}

// Start alongside font loading. Reuse one object URL until the document closes.
let ready: string | undefined;
const pending =
  typeof window === "undefined"
    ? Promise.resolve(lake)
    : loadLake()
        .catch(() => lake)
        .then((uri) => {
          ready = uri;
          return uri;
        });

export function LakeBackground() {
  const [uri, setUri] = React.useState(ready);
  React.useEffect(() => {
    void pending.then(setUri);
  }, []);
  if (!uri) return null;
  return (
    <Image
      accessible={false}
      source={{ uri }}
      resizeMode="cover"
      style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
    />
  );
}
