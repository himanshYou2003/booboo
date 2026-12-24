import React from "react";
import { Image, PixelRatio } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import {
  Skia,
  SkiaPictureView,
  type SkPicture,
} from "@shopify/react-native-skia";
import type { FlatSvgProps } from "./FlatSvg";

// Only the game's static vector primitives are supported. Unrecognized artwork
// falls back to react-native-svg rather than silently dropping parts of it.
const tags = new Map<unknown, string>([
  [Circle, "circle"],
  [Defs, "defs"],
  [Ellipse, "ellipse"],
  [G, "g"],
  [LinearGradient, "linearGradient"],
  [Path, "path"],
  [RadialGradient, "radialGradient"],
  [Rect, "rect"],
  [Stop, "stop"],
]);
const attributes: Record<string, string> = {
  strokeWidth: "stroke-width",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
  stopColor: "stop-color",
  stopOpacity: "stop-opacity",
  fillRule: "fill-rule",
  fillOpacity: "fill-opacity",
  strokeDasharray: "stroke-dasharray",
};
function markup(child: React.ReactNode): string {
  if (child == null || typeof child === "boolean") return "";
  if (Array.isArray(child)) return child.map(markup).join("");
  if (!React.isValidElement<Record<string, unknown>>(child))
    throw Error("Unsupported SVG child");
  const { children, ...props } = child.props;
  if (child.type === React.Fragment) return markup(children as React.ReactNode);
  const tag = tags.get(child.type);
  if (!tag) throw Error("Unsupported SVG component");
  let out = "<" + tag;
  for (const [name, value] of Object.entries(props)) {
    if (value == null) continue;
    if (typeof value !== "number" && typeof value !== "string")
      throw Error("Unsupported SVG prop");
    out +=
      " " +
      (attributes[name] ?? name) +
      '="' +
      String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;") +
      '"';
  }
  return children == null
    ? out + "/>"
    : out + ">" + markup(children as React.ReactNode) + "</" + tag + ">";
}

const pictures = new Map<string, SkPicture>();
const sprites = new Map<string, string>();
function remember<T>(
  cache: Map<string, T>,
  key: string,
  value: T,
  limit: number,
) {
  if (cache.size >= limit) cache.delete(cache.keys().next().value!);
  cache.set(key, value);
  return value;
}

function draw({
  width,
  height,
  viewBox,
  preserveAspectRatio,
  children,
  cacheKey,
  sprite,
}: FlatSvgProps) {
  const key = cacheKey + ":" + width + ":" + height;
  const cached = sprite ? sprites.get(key) : pictures.get(key);
  if (cached) return cached;
  const svg = Skia.SVG.MakeFromString(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox ?? "0 0 " + width + " " + height}" preserveAspectRatio="${preserveAspectRatio ?? "xMidYMid meet"}">${markup(children)}</svg>`,
  );
  if (!svg) return null;
  if (sprite) {
    // Small, repeated images need no per-cell GPU surface or texture view.
    const scale = Math.min(PixelRatio.get(), 3);
    const surface = Skia.Surface.Make(
      Math.ceil(width * scale),
      Math.ceil(height * scale),
    );
    if (!surface) return null;
    const canvas = surface.getCanvas();
    canvas.clear(Skia.Color("transparent"));
    canvas.scale(scale, scale);
    canvas.drawSvg(svg, width, height);
    const image = surface.makeImageSnapshot();
    const uri = "data:image/png;base64," + image.encodeToBase64();
    image.dispose();
    surface.dispose();
    return remember(sprites, key, uri, 64);
  }
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height));
  canvas.drawSvg(svg, width, height);
  const picture = recorder.finishRecordingAsPicture();
  return cacheKey ? remember(pictures, key, picture, 8) : picture;
}

export function FlatSvg(props: FlatSvgProps) {
  const { cacheKey, sprite, ...svgProps } = props;
  const { width, height } = props;
  let art;
  try {
    art = draw(props);
  } catch (error) {
    if (__DEV__) console.warn("Using SVG fallback", cacheKey, error);
  }
  if (!art) return <Svg {...svgProps} />;
  return typeof art === "string" ? (
    <Image
      accessible={false}
      fadeDuration={0}
      style={{ width, height }}
      source={{ uri: art }}
    />
  ) : (
    <SkiaPictureView
      pointerEvents="none"
      style={{ width, height }}
      picture={art}
    />
  );
}
