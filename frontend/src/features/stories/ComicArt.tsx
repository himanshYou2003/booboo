import React from "react";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { Companion, type Mood } from "../../components/Companion";
import type { CompanionId } from "../../content/companions";
import { StoryObject, ink } from "./ArtProps";

type Shot = { id: CompanionId; chapter: number; index: number; text: string };
type Place =
  | "meadow"
  | "desert"
  | "winter"
  | "rain"
  | "theater"
  | "sea"
  | "sky"
  | "night"
  | "home";
type Palette = [Place, string, string, string, string];

const palette: Record<CompanionId, Palette> = {
  pip: ["meadow", "#75dcd2", "#fff498", "#8cc754", "#225953"],
  mushroom: ["meadow", "#ffa599", "#ffecb7", "#ea8c63", "#652e47"],
  acorn: ["meadow", "#e99f69", "#ffdd84", "#c78c53", "#593337"],
  cactus: ["desert", "#353c88", "#f7b46e", "#d2795b", "#57384b"],
  peach: ["winter", "#83c5f3", "#e9fffe", "#86bddb", "#40597e"],
  bunny: ["home", "#87586b", "#ffb05b", "#bb6856", "#683f49"],
  frog: ["rain", "#4671a3", "#bce8d4", "#4ba78e", "#124459"],
  duck: ["sky", "#65bcf1", "#ffedbe", "#8188c2", "#454b7c"],
  chick: ["home", "#77bac3", "#ffdfa1", "#ce8853", "#633b37"],
  cat: ["theater", "#20204d", "#99659b", "#b9475a", "#451d48"],
  fox: ["theater", "#662c54", "#ff914a", "#bb4842", "#562435"],
  bear: ["home", "#86b98a", "#ffcf77", "#a86c47", "#55383c"],
  turtle: ["meadow", "#cbc8a5", "#fff4df", "#b29a6d", "#624c43"],
  bee: ["meadow", "#ffbc51", "#fffad1", "#a8bf62", "#455934"],
  ladybug: ["theater", "#952f48", "#f3ae71", "#d13645", "#371b30"],
  panda: ["sky", "#75bdac", "#fcf0b8", "#559b80", "#214c48"],
  otter: ["sea", "#77ccdf", "#28518f", "#244273", "#132d57"],
  owl: ["night", "#27275e", "#be769a", "#594983", "#272149"],
  butterfly: ["theater", "#3b2348", "#f6a476", "#b8353f", "#421b35"],
  axolotl: ["sea", "#387dad", "#121538", "#333f75", "#131d42"],
};

function placeFor(id: CompanionId, chapter: number): Place {
  if (id === "axolotl" && (chapter === 0 || chapter === 7)) return "home";
  if (id === "butterfly" && chapter === 0) return "sky";
  if (id === "peach" && chapter === 3) return "meadow";
  if (id === "cat" && chapter === 0) return "night";
  return palette[id][0];
}

// A single compound path keeps the printed dots inexpensive on long pages.
const dots = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: 15 }, (_, col) => {
    const r = 2.15 - (row + col) * 0.095;
    return `M${col * 7 + (row % 2) * 3.5} ${row * 7}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }).join(""),
).join("");

const stars =
  "M40 43l3 9 9 3 -9 2 -3 9 -3 -9 -8 -2 8 -3ZM239 20l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2ZM313 78l3 8 8 2 -8 2 -3 8 -3 -8 -8 -2 8 -2ZM138 31h4v4h-4ZM183 55h3v3h-3ZM53 18h3v3h-3ZM202 108h3v3h-3Z";
const cloud =
  "M-9 26Q-4 10 14 15C18 -6 51 -5 54 13Q71 9 77 23Q108 20 108 28H-10Z";

function Scenery({ id, chapter, index }: Shot) {
  const place = placeFor(id, chapter);
  const [, top, horizon, land, shade] = palette[id];
  const gradient = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const moonX = index % 2 === 0 ? 274 : 83;
  return (
    <>
      <Defs>
        <LinearGradient id={gradient} x1="0%" x2="0%" y1="0%" y2="100%">
          <Stop offset="0" stopColor={top} />
          <Stop offset="1" stopColor={horizon} />
        </LinearGradient>
      </Defs>
      <Rect width={360} height={180} fill={`url(#${gradient})`} />
      {place === "sea" ? (
        <>
          <Path
            d="M27 0H96L159 180H117ZM100 0H127L180 180H161ZM184 0H196L230 180H222Z"
            fill="#c7ffff"
            opacity={0.18}
          />
          <Path
            d="M0 3Q15 15 40 9T100 9T169 9T210 7T270 6T370 10V0H0Z"
            fill="#b7edfe"
            opacity={0.35}
          />
          <G fill="none" stroke="#9df8ff" opacity={0.7} strokeWidth={1.5}>
            <Circle cx={23} cy={65} r={6} />
            <Circle cx={35} cy={39} r={3} />
            <Circle cx={19} cy={32} r={8} />
            <Circle cx={324} cy={47} r={10} />
            <Circle cx={315} cy={63} r={4} />
            <Circle cx={344} cy={84} r={6} />
          </G>
          <Path
            d="M0 123L20 105L47 111L75 152L130 121L154 130L208 140L256 95L285 114L320 98L360 135V180H0Z"
            fill={land}
          />
          <Path
            d="M38 177Q3 131 22 95Q21 127 39 136Q31 105 44 89Q43 143 65 140M332 179Q293 131 315 108Q337 143 333 137Q318 98 356 71V180Z"
            fill={shade}
          />
        </>
      ) : place === "theater" ? (
        <>
          <Path
            d="M40 0H80L238 170H72ZM270 0H287L275 170H118Z"
            fill="#ffe798"
            opacity={0.28}
          />
          <Path d={stars} fill="#ffeab3" />
          {[false, true].map((flip) => (
            <G
              key={String(flip)}
              transform={flip ? "translate(360 0) scale(-1 1)" : undefined}
            >
              <Path
                d="M0 0H80Q73 66 30 92Q48 138 54 180H0Z"
                fill={land}
                stroke={ink}
                strokeWidth={2}
              />
              <Path
                d="M44 0Q50 54 23 88Q30 55 27 0M24 100Q43 152 30 180H20Z"
                fill={shade}
                opacity={0.8}
              />
              <Path
                d="M0 86L31 89L33 99L0 96Z"
                fill="#ffbe54"
                stroke={ink}
                strokeWidth={2}
              />
            </G>
          ))}
        </>
      ) : place === "home" ? (
        <>
          <Path
            d="M0 0H360V22H0ZM68 12H78V146H68ZM281 12H294V151H281ZM176 12H184V122H176ZM70 64H291V72H70Z"
            fill={shade}
            opacity={0.6}
          />
          <Path d="M0 0H78V146H0ZM282 0H360V146H282Z" fill={land} />
          <Path
            d="M0 46H76M0 94H76M282 46H360M282 94H360"
            strokeWidth={6}
            stroke={shade}
          />
          {[5, 35, 300, 327].map((x, i) => (
            <G key={x} translateX={x} translateY={i % 2 === 0 ? 14 : 62}>
              <Rect
                width={20}
                height={30}
                rx={5}
                fill="#ffc579"
                stroke={shade}
                strokeWidth={2}
              />
              <Rect x={1} y={-3} width={18} height={6} rx={1} fill={shade} />
              <Rect x={5} y={9} width={10} height={9} fill="#ffeeba" />
            </G>
          ))}
        </>
      ) : (
        <>
          <Circle cx={moonX} cy={51} r={37} fill="#fffada" opacity={0.3} />
          <Circle cx={moonX} cy={51} r={28} fill="#fffada" />
          {place === "night" || place === "desert" ? (
            <Path d={stars} fill="#ffeec1" />
          ) : (
            <G fill="#fffbe6" opacity={0.8}>
              <Path
                d={cloud}
                translateX={-15 + (index % 4) * 16}
                translateY={18}
              />
              <Path
                d={cloud}
                translateX={218 + (index % 5) * 12}
                translateY={43}
              />
            </G>
          )}
          {place === "sky" ? (
            <>
              <G fill="#fff9e5">
                <Path d={cloud} translateX={70} translateY={88} scale={1.4} />
                <Path d={cloud} translateX={270} translateY={102} />
              </G>
              <Path
                d="M-9 85Q12 71 56 85L26 123ZM287 55Q314 44 366 53L332 87Z"
                fill={land}
              />
            </>
          ) : (
            <>
              <Path
                d="M-10 119L65 58L107 108L164 71L228 114L321 76L380 101V180H-10Z"
                fill={land}
                opacity={0.65}
              />
              <Path d="M-5 112Q63 80 145 114T360 92V180H-5Z" fill={land} />
              {place === "night" ? (
                <Path
                  d="M0 128V70L42 36L83 70V122H104V95L135 67L170 95V122H262V70L294 34L320 64V76H344V53H360V144Z"
                  fill={shade}
                />
              ) : (
                place !== "desert" && (
                  <Path
                    d="M0 35L14 22L12 67L47 39L16 87L20 140H0ZM360 125H350L345 86L319 65L345 72L339 16L355 30Z"
                    fill={shade}
                  />
                )
              )}
              {place === "winter" && (
                <Path
                  d="M22 34h4v4h-4ZM56 67h5v5h-5ZM183 15h5v5h-5ZM231 50h3v3h-3ZM296 72h5v5h-5ZM337 25h5v5h-5Z"
                  fill="#fff"
                />
              )}
              {place === "rain" && (
                <Path
                  d="M18 127l21 -47M27 61l16 -34M77 55l21 -45M124 109l19 -40M177 40l15 -32M228 91l19 -40M281 47l19 -40M333 122l21 -46"
                  stroke="#d1ffff"
                  strokeWidth={2}
                />
              )}
            </>
          )}
        </>
      )}
      <Path
        d="M0 142Q90 126 190 136T360 130V180H0Z"
        fill={
          place === "winter"
            ? "#d0f4fa"
            : place === "meadow"
              ? "#f6d88a"
              : shade
        }
      />
      <Path d={dots} fill={ink} opacity={0.25} />
      <Path
        d={dots}
        transform="translate(360 180) rotate(180)"
        fill="#fffbea"
        opacity={0.26}
      />
    </>
  );
}

function expression(text: string, side: number, index: number): Mood {
  if (/\b(cry|crying|sobbing)\b|in tears|tear rolled/i.test(text)) return "cry";
  if (/sad|alone|hurt|sorry|afraid|frighten|wrong|worri|lost/i.test(text))
    return "worried";
  if (/sleep|dreaming|asleep/i.test(text)) return "sleep";
  if (/laugh|giggl|sneez/i.test(text)) return "laugh";
  if (
    /!|suddenly|bolt|jump|tumble|shock|fell|fall|dives|face first|overturns/i.test(
      text,
    )
  )
    return "surprised";
  if (/\?|why|thought|wonder/i.test(text)) return "curious";
  if (/smil|delight|happy|grin|thank/i.test(text)) return "happy";
  if (index % 3 === 2) return "think";
  return side === 1 ? "right" : "left";
}

// Mix wide establishing shots, reaction close-ups and insert shots. The
// companion always looks inward. Flip blocking, never the character art.
export function ComicArt(props: Shot) {
  const { id, index, chapter, text } = props;
  const [, , , , shade] = palette[id];
  const mode = index === 0 ? 0 : (index + chapter) % 5;
  const side = index % 2 === 0 ? 1 : -1;
  const mood = expression(text, side, index);
  const action = mood === "surprised" || mood === "laugh";
  const inset = mode === 3;
  const close = mode === 2;
  const portrait = close && text.startsWith("“");
  const size = close ? 210 : inset ? 73 : mode === 1 ? 109 : 133;
  const x = portrait ? 180 : 180 - side * (close ? 66 : inset ? 110 : 78);
  const y = close ? 116 : inset ? 99 : mode === 1 ? 78 : 87;
  const objectX = 180 + side * (inset ? 49 : 87);
  const objectScale = inset ? 1.55 : close ? 0.72 : mode === 1 ? 1.15 : 0.95;
  const tilt = side * (action ? -17 : mode === 4 ? -8 : inset ? 13 : 6);
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 360 180"
      preserveAspectRatio="xMidYMid slice"
      accessible={false}
    >
      <Scenery {...props} />
      {action && (
        <Path
          d="M0 0L84 48L12 0ZM98 0L125 50L112 0ZM193 0L186 33L204 0ZM360 2L290 56L360 22ZM360 138L292 120L360 151ZM286 180L230 129L306 180ZM0 180L98 119L25 180ZM0 98L60 99L0 86Z"
          fill="#fffad4"
          opacity={0.75}
        />
      )}
      {!close && (
        <Ellipse
          cx={x}
          cy={151}
          rx={size * 0.44}
          ry={8}
          fill={ink}
          opacity={0.29}
        />
      )}
      {!portrait && (
        <>
          <Ellipse
            cx={objectX}
            cy={147}
            rx={36 * objectScale}
            ry={6}
            fill={ink}
            opacity={0.22}
          />
          <G
            transform={`translate(${objectX} ${inset ? 90 : 98}) rotate(${side * (mode === 1 ? 13 : -6)}) scale(${objectScale})`}
          >
            {inset && <Circle r={52} opacity={0.35} fill="#fff9c7" />}
            <StoryObject id={id} chapter={chapter} text={text} />
          </G>
        </>
      )}
      <G
        transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size / 100}) translate(-50 -50)`}
      >
        <Companion id={id} size={100} mood={mood} />
      </G>
      {action && (
        <Path
          d="M-26 -36L-42 -55M-34 -24L-55 -31M-15 -40L-21 -65"
          transform={`translate(${x} ${y}) scale(${side} 1)`}
          stroke="#fff6b5"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
      )}
      <Path
        d="M0 180V129Q17 135 22 166Q31 144 48 141Q48 161 36 172Q62 158 76 180ZM360 180V140Q340 142 341 166Q320 143 309 154Q321 162 318 176Q294 162 277 180Z"
        fill={shade}
        stroke={ink}
        strokeWidth={2}
      />
    </Svg>
  );
}
