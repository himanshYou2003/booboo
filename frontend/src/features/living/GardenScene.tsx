import React from "react";
import { Pressable, View } from "react-native";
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
import { FlatSvg } from "../../components/FlatSvg";
import { Butterfly, Flower } from "../../components/art";
import { seasonalVisitors } from "../../content/season";
import { gardenName, GardenFlower, SeasonVisitor } from "./SeasonArt";
import {
  Evolution,
  Wander,
  Resident,
  Relic,
  MidgroundMarketProps,
  ForegroundMarketProps,
} from "./GardenLife";
import { selectedGuardian, guardianPairs, pairIndex } from "./landscape";
import { Companion } from "../../components/Companion";
import type { Trophy } from "../../engine/trophies";
import { TrophyFlower, trophyLabel } from "../trophies/TrophyFlower";
import { TrophyCanopy } from "../trophies/TrophyArtCanopy";
import type { Save } from "../../progress/game";
import { features, planting, weather, worlds } from "./landscape";

const star = "M0 -6 Q1 0 5 0 Q1 1 0 6 Q-1 1 -5 0 Q-1 -1 0 -6Z";
const plots = [
  [180, 207],
  [107, 197],
  [253, 197],
  [39, 211],
  [321, 211],
];
const specks = Array.from({ length: 27 }, (_, i) => [
  (i * 71 + 13) % 356,
  8 + ((i * 37) % 137),
]);
const tree = (
  <G>
    <Path d="M-8 0Q-1 -28 -10 -56L1 -44L9 -65Q1 -34 7 0Z" fill="#77443c" />
    <Path d="M-5 -31C-41 -24 -45 -62 -23 -66C-25 -96 20 -108 24 -70C50 -60 34 -26 12 -33Q4 -24 -5 -31Z" />
    <Path
      d="M-30 -57Q-29 -65 -18 -65Q-14 -94 11 -85Q-9 -76 -11 -57Q-24 -62 -30 -49Z"
      fill="#fff8ec"
      opacity={0.55}
    />
  </G>
);

function motif(id: number) {
  switch (id) {
    case 1:
      return (
        <Path
          d="M236 0L10 126H55ZM242 0L116 126H157ZM250 0L209 126H236Z"
          fill="#fff6af"
          opacity={0.4}
        />
      );
    case 2:
      return (
        <G fill="none" strokeWidth={5} opacity={0.68}>
          {["#fcc0d4", "#fff997", "#92ffe3"].map((stroke, i) => (
            <Path
              key={stroke}
              stroke={stroke}
              d={`M55 ${105 + i * 5}Q170 ${-64 + i * 5} 299 ${105 + i * 5}`}
            />
          ))}
        </G>
      );
    case 5:
      return (
        <G>
          {[45, 127, 191, 309].map((x) => (
            <G key={x} transform={`translate(${x} ${18 + (x % 37)})`}>
              <Circle r={16} fill="#ffdf70" opacity={0.25} />
              <Rect
                x={-6}
                y={-8}
                width={12}
                height={16}
                rx={4}
                fill="#ffad55"
              />
              <Path d="M-3 8H3" stroke="#fcffbc" strokeWidth={3} />
            </G>
          ))}
        </G>
      );
    case 6:
      return (
        <Path
          d="M0 0 Q61 74 189 29T360 7V23 Q217 37 168 58T0 12Z"
          fill="#76ffdd"
          opacity={0.45}
        />
      );
    case 7:
      return (
        <G fill="#fff9fb">
          {[100, 183, 290].map((x) => (
            <Path
              key={x}
              transform={`translate(${x} ${20 + (x % 45)})`}
              d="M-25 0Q-29 -8 -16 -8Q-9 -27 3 -8Q22 -10 24 0L0 15Z"
            />
          ))}
        </G>
      );
    default:
      return (
        <G fill={["#ffe4e8", "", "", "#ffec87", "#f5fcff"][id]}>
          {specks.map(([x, y], i) => (
            <Path
              key={x}
              transform={`translate(${x} ${y}) rotate(${i * 47})`}
              d={id === 4 ? star : "M-3 4Q-4 -5 3 -5Q6 2 -3 4Z"}
            />
          ))}
        </G>
      );
  }
}

const propLabels: Record<string, string> = {
  wind_chimes: "Wind Chimes",
  glow_mushrooms: "Glow Mushrooms",
  koi_pond: "Koi Pond",
  stone_bridge: "Stone Bridge",
  tea_pavilion: "Tea Pavilion",
  crystal_fountain: "Crystal Fountain",
};

const spotNames = ["Centre", "Left", "Right", "Far left", "Far right"] as const;

export function GardenScene({
  save,
  width,
  hidden,
  reduced = true,
  selectedSlot,
  onSelectSlot,
  maxSlot = 5,
  trophies = [],
  onInspectTrophy,
  trophySet,
}: {
  save: Save;
  width: number;
  hidden?: number;
  reduced?: boolean;
  selectedSlot?: number;
  onSelectSlot?: (index: number) => void;
  maxSlot?: number;
  trophies?: Trophy[];
  onInspectTrophy?: (trophy: Trophy) => void;
  trophySet?: string;
}) {
  const { n, stage, tier, season, sky, claimed, decor, accessory } =
    features(save);
  const [title, top, base, leaves, grass, shade] = worlds[season];
  const earned = !!save.world?.stages?.includes("season-" + season);
  const slots = planting(save);
  const awards = slots.map((seed) => trophies.find((t) => t.seed === seed));
  const trophyPlots = plots.filter((_, i) => {
    const award = awards[i];
    return (
      award &&
      (trophySet !== "Three Ways Home" ||
        (award.level === 42 && award.finish === 12 && award.perfect))
    );
  });
  const guest = selectedGuardian(save);
  const moon = sky === 3;
  const rewards = save.world?.rewards ?? [];
  const props = save.world?.props ?? [];
  const marketAccessory = save.world?.marketAccessory;
  const dusk = !!save.world?.dusk && rewards.includes("mastery");
  const golden = rewards.includes("combo");
  const windchime = rewards.includes("swift");
  const scale = width / 360;
  const id = "sky" + React.useId().replace(/[^a-z0-9]/gi, "");
  const height = 254 * scale;
  const at = (x: number, y: number, size: number) => ({
    position: "absolute" as const,
    left: (x - size / 2) * scale,
    top: (y - size / 2) * scale,
  });
  const size = 39 + 4 * tier;
  return (
    <View
      accessible={!onSelectSlot && !(onInspectTrophy && awards.some(Boolean))}
      accessibilityLabel={[
        title,
        weather[sky],
        ...(trophySet ? [trophySet] : []),
        ...slots.map(gardenName),
        ...props.map((p) => propLabels[p] ?? p),
        ...(earned ? [seasonalVisitors[season]] : []),
        ...(guest
          ? [guest.title, ...guardianPairs[pairIndex(guest.level)]]
          : []),
      ].join(", ")}
      style={{
        width,
        height,
        borderRadius: 22,
        overflow: "hidden",
        backgroundColor: grass,
      }}
    >
      <FlatSvg
        cacheKey={[
          "garden4",
          Number(dusk),
          Number(golden),
          Number(windchime),
          season,
          stage,
          sky,
          Number(earned),
          ...decor.map(Number),
          ...props.slice().sort(),
          slots.length,
        ].join("-")}
        width={width}
        height={height}
        viewBox="0 0 360 254"
      >
        <Defs>
          <LinearGradient
            id={id}
            x1={0}
            y1={0}
            x2={0}
            y2={167}
            gradientUnits="userSpaceOnUse"
          >
            <Stop
              offset={0}
              stopColor={moon ? "#172858" : dusk ? "#8663ce" : top}
            />
            <Stop
              offset={1}
              stopColor={moon ? "#a581bc" : dusk ? "#ffb297" : base}
            />
          </LinearGradient>
        </Defs>
        <Rect width={360} height={254} fill={`url(#${id})`} />
        <Circle cx={246} cy={47} r={37} fill="#fff9c1" opacity={0.22} />
        <Circle cx={246} cy={47} r={24} fill="#fff6bd" />
        {moon && <Circle cx={237} cy={40} r={21} fill="#484773" />}
        {earned && motif(season)}
        {(moon || n >= 750) &&
          specks
            .slice(0, 15)
            .map(([x, y]) => (
              <Path
                key={x}
                transform={`translate(${x} ${y % 70}) scale(0.6)`}
                d={star}
                fill="#ffffd9"
              />
            ))}
        <Path
          d="M0 114Q60 89 111 57Q120 51 130 61L166 84L207 65L260 93L329 59L360 72V164H0Z"
          fill={shade}
          opacity={0.47}
        />
        <Path
          fill="#fffaef"
          opacity={0.7}
          d="M87 71L112 56Q119 51 130 61L146 72L126 66L117 74L109 66Z"
        />
        {n >= 250 && (
          <G transform="translate(163 38)">
            <Path d="M-31 0L0 24L30 0Z" fill="#a96149" />
            <Ellipse rx={31} ry={7} fill={grass} />
            <G transform="scale(.36)" fill={leaves}>
              {tree}
            </G>
          </G>
        )}
        {n >= 1000 && (
          <Path
            fill="#fff6b6"
            stroke="#75476e"
            d="M141 37V20L146 11L151 20V27H156V15L163 3L170 15V27H175V20L180 11L185 20V37Z"
          />
        )}
        <Path d="M0 87Q80 76 182 113Q303 63 360 91V254H0Z" fill={shade} />
        {n >= 500 && (
          <G fill={leaves}>
            {[42, 69, 84, 101, 270, 291, 308].map((x) => (
              <G
                key={x}
                transform={`translate(${x} 113) scale(${0.37 + (x % 5) / 13})`}
              >
                {tree}
              </G>
            ))}
          </G>
        )}
        <Path d="M0 100Q98 123 156 112Q266 91 360 113V254H0Z" fill={grass} />
        {n >= 100 && (
          <Path
            d="M218 91Q227 117 206 129H247Q233 105 241 88Z"
            stroke="#e4fffa"
            strokeWidth={3}
            fill="#71dce2"
          />
        )}
        {n >= 10 && (
          <G>
            <Path
              d="M60 140C66 122 120 134 170 123S289 110 308 136Q331 158 181 163T60 140Z"
              fill="#65cdd2"
              stroke="#e2fff3"
              strokeWidth={3}
            />
            <Path
              d="M205 132H236M224 139H256M74 143H123"
              stroke="#fff9da"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </G>
        )}
        {n >= 25 && (
          <G strokeLinecap="round" fill="none">
            <Path
              d="M85 145Q131 115 184 139"
              stroke="#915038"
              strokeWidth={10}
            />
            <Path
              d="M85 139Q131 109 184 133"
              stroke="#ffbd72"
              strokeWidth={5}
            />
            <Path
              d="M85 126Q131 96 184 120M88 121V138M133 108V126M180 115V131"
              stroke="#734335"
              strokeWidth={4}
            />
          </G>
        )}
        <MidgroundMarketProps
          props={props}
          night={moon || dusk}
          hasPond={n >= 10}
        />
        <G fill={leaves}>
          <G transform="translate(26 138) scale(1.35)">{tree}</G>
          <G transform="translate(341 129) scale(1.15)">{tree}</G>
        </G>
        <Path d="M0 138Q172 180 360 132V254H0Z" fill={grass} />
        <Path
          d="M0 166Q85 150 193 176T360 151V254H0Z"
          fill={shade}
          opacity={0.5}
        />
        <Path d="M0 198Q70 165 169 202T360 175V254H0Z" fill={shade} />
        {moon && (
          <Rect y={83} width={360} height={171} opacity={0.28} fill="#34335c" />
        )}
        <ForegroundMarketProps props={props} night={moon || dusk} />
        {decor[0] && (
          <G stroke="#714f45" strokeWidth={3}>
            <Path d="M45 159V121" />
            <Rect x={36} y={107} width={18} height={24} rx={6} fill="#ffef88" />
            <Path d="M31 109L45 99L59 109Z" fill="#b5634a" />
          </G>
        )}
        {decor[1] &&
          [298, 319].map((x) => (
            <G key={x} transform={`translate(${x} ${148 + (x % 13)})`}>
              <Rect
                x={-5}
                y={-3}
                width={10}
                height={16}
                rx={4}
                fill="#fff7d9"
              />
              <Path d="M-13 1C-10 -21 11 -19 14 1Z" fill="#ed474f" />
              <Circle cy={-7} r={3} fill="white" />
            </G>
          ))}
        {decor[2] && (
          <G transform="translate(270 87)">
            <Path
              d="M-15 31L-9 -7L0 -14L9 -7L15 31Z"
              fill="#fff0ca"
              stroke="#764550"
              strokeWidth={2}
            />
            {[24, 114, 204, 294].map((r) => (
              <Path
                key={r}
                d="M0 0L0 -24L8 -24Z"
                transform={`rotate(${r})`}
                fill="#aa5e51"
              />
            ))}
            <Circle r={4} fill="#754456" />
          </G>
        )}
        {decor[3] && (
          <G>
            <Path d="M0 0Q180 57 360 0" stroke="#583445" fill="none" />
            {[40, 80, 120, 160, 200, 240, 280, 320].map((x) => (
              <Path
                key={x}
                d={star}
                transform={`translate(${x} ${(114 * x * (360 - x)) / 129600 + 5})`}
                fill="#fff4a1"
              />
            ))}
          </G>
        )}
        {plots.map(([x, y], i) => (
          <G key={x} transform={`translate(${x} ${y})`}>
            <Ellipse cy={30} rx={26} ry={7} fill="#173f48" opacity={0.34} />
            {slots[i] === undefined && (
              <G transform="translate(0 29)">
                <Path
                  d="M0 0Q1 -8 -3 -15"
                  stroke="#1f6046"
                  strokeWidth={2}
                  fill="none"
                />
                <Path
                  d="M-2 -10Q-17 -9 -16 -19Q-5 -21 -2 -10ZM-1 -6Q1 -18 12 -17Q13 -6 -1 -6Z"
                  fill="#a9e664"
                  stroke="#31582f"
                  strokeWidth={1.5}
                />
              </G>
            )}
            {slots[i] !== undefined && (
              <Path
                d="M0 30Q-19 31 -24 15Q-10 11 0 25Q9 11 24 16Q20 34 0 30"
                fill="#9edd6a"
                stroke="#2b6745"
                strokeWidth={2}
              />
            )}
          </G>
        ))}
        {windchime && (
          <G stroke="#814c26" strokeWidth={1.8}>
            <Path d="M316 0V20 M309 25V40 M316 25V47 M323 25V40" />
            <Path fill="#f9b733" d="M304 26Q316 6 328 26Z" />
            <Circle cx={316} cy={47} r={4} fill="#fff3af" />
          </G>
        )}
        {golden &&
          specks
            .slice(0, 12)
            .map(([x, y], i) => (
              <Ellipse
                key={i}
                cx={x}
                cy={110 + (y % 73)}
                rx={4}
                ry={2.5}
                fill="#ffe44e"
                stroke="#fff5b3"
              />
            ))}
        {n >= 50 &&
          specks.slice(0, 14).map(([x, y]) => (
            <G key={x} transform={`translate(${x} ${90 + (y % 91)})`}>
              <Circle r={6} fill="#fff277" opacity={0.3} />
              <Circle r={2} fill="#fff6a4" />
            </G>
          ))}
        {(sky === 1 || sky === 2) && (
          <G
            stroke="#fff"
            strokeLinecap="round"
            opacity={0.82}
            strokeWidth={sky === 1 ? 2 : 4}
          >
            {specks.map(([x, y]) => (
              <Path
                key={x}
                d={`M${x} ${y * 1.4} ${sky === 1 ? "l-4 12" : "v1"}`}
              />
            ))}
          </G>
        )}
      </FlatSvg>
      {save.world?.peak === 10 && (
        <View style={at(58, 42, 50)}>
          <Svg width={50 * scale} height={50 * scale} viewBox="0 0 50 50">
            <Circle cx={25} cy={25} r={23} fill="#ffda49" opacity={0.35} />
            {Array.from({ length: 10 }, (_, i) => (
              <Path
                key={i}
                transform={`rotate(${36 * i} 25 25)`}
                fill="#fff39a"
                d="M22 10L25 0L28 10Z"
              />
            ))}
            <Circle
              cx={25}
              cy={25}
              r={14}
              fill="#ffc42b"
              stroke="#fff7b9"
              strokeWidth={3}
            />
          </Svg>
        </View>
      )}
      {trophySet && trophyPlots.length >= 2 && (
        <TrophyCanopy
          key={trophySet}
          width={width}
          plots={trophyPlots}
          reduced={reduced}
        />
      )}
      {slots.map((seed, i) => {
        const [x, y] = plots[i];
        const trophy = awards[i];
        if (!trophy)
          return (
            <View key={i} style={at(x, y, 58)}>
              <GardenFlower size={58 * scale} seed={seed} />
            </View>
          );
        const inspect = !onSelectSlot && onInspectTrophy;
        return (
          <View key={i} style={at(x, y - 5, 70)}>
            <View
              pointerEvents="none"
              accessibilityElementsHidden={!!inspect}
              importantForAccessibility={
                inspect ? "no-hide-descendants" : "auto"
              }
            >
              <TrophyFlower trophy={trophy} size={70 * scale} />
            </View>
            {inspect && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Inspect ${spotNames[i].toLowerCase()} flower. ${trophyLabel(trophy)}`}
                onPress={() => inspect(trophy)}
                style={({ pressed }) => ({
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  borderRadius: 35 * scale,
                  backgroundColor: pressed ? "#fff7bd55" : "transparent",
                })}
              />
            )}
          </View>
        );
      })}
      {onSelectSlot &&
        plots.map(([x, y], i) => {
          const enabled = i < maxSlot;
          if (!enabled) return null;
          const active = i === selectedSlot;
          const hit = 64 * scale;
          return (
            <Pressable
              key={`spot-${i}`}
              accessibilityRole="button"
              accessibilityLabel={`${spotNames[i]} spot${slots[i] !== undefined ? `, ${gardenName(slots[i])}` : ", empty"}`}
              accessibilityState={{ selected: active }}
              onPress={() => onSelectSlot(i)}
              style={({ pressed }) => ({
                position: "absolute",
                left: x * scale - hit / 2,
                top: y * scale - hit / 2 + 4 * scale,
                width: hit,
                height: hit,
                borderRadius: hit / 2,
                borderWidth: active ? 2.5 : 1.5,
                borderStyle: active ? "solid" : "dashed",
                borderColor: active ? "#ffd24c" : "#ffffff99",
                backgroundColor: active
                  ? "#ffe58f2e"
                  : pressed
                    ? "#ffffff26"
                    : "transparent",
                boxShadow: active ? "0 0 12px #ffd24c99" : undefined,
                zIndex: 10,
              })}
            />
          );
        })}
      {earned && (
        <View style={at(277, 143, 40)}>
          <SeasonVisitor season={season} size={40 * scale} />
        </View>
      )}
      {rewards.includes("hybrid") && (
        <View style={at(125, 105, 30)}>
          <Butterfly seed={7} size={30 * scale} />
        </View>
      )}
      {n >= 25 && (
        <View style={at(221, 154, 30)}>
          <Companion id="duck" size={30 * scale} happy />
        </View>
      )}
      {n >= 5 && (
        <View style={at(77, 84, 31)}>
          <Butterfly seed={3} size={31 * scale} />
        </View>
      )}
      {claimed > 0 && (
        <View style={at(284, 49, 32)}>
          <Companion id="bee" size={32 * scale} />
        </View>
      )}
      {guest && (
        <>
          <View style={at(74, 128, 66)}>
            <Relic level={guest.level} seed={guest.seed} size={66 * scale} />
          </View>
          <View style={at(108, 150, 39)}>
            <Resident level={guest.level} size={39 * scale} />
          </View>
        </>
      )}
      {save.pip && (
        <View style={at(181, 137, size)}>
          <Wander reduced={reduced} hidden={hidden} scale={scale}>
            {tier >= 3 && (
              <Svg
                width={size * scale}
                height={size * scale}
                style={{ position: "absolute" }}
                viewBox="0 0 100 100"
              >
                <Circle
                  cx={50}
                  cy={50}
                  r={47}
                  fill={tier === 4 ? "#fff4a4" : "#e8ffc9"}
                  stroke="#fff"
                  strokeWidth={4}
                />
              </Svg>
            )}
            <Evolution tier={tier} size={size * scale} />
            <Companion
              id={save.companion}
              size={size * scale}
              happy
              marketAccessory={marketAccessory}
            />
            {marketAccessory !== "leaf_hat" &&
              marketAccessory !== "star_halo" && (
                <View style={at(size / 2, 3, 25)}>
                  {accessory === 2 ? (
                    <Flower seed={2} size={25 * scale} />
                  ) : (
                    <Svg
                      width={25 * scale}
                      height={25 * scale}
                      viewBox="0 0 25 25"
                    >
                      {accessory === 1 && (
                        <Path
                          d="M12 12Q-6 -3 3 21L12 15Q32 28 22 6Z"
                          fill="#fa6580"
                          stroke="#892d50"
                          strokeWidth={2}
                        />
                      )}
                      {accessory === 3 && (
                        <Path
                          d="M2 4L8 10L13 2L18 10L23 4L20 20H5Z"
                          fill="#ffe45c"
                          stroke="#915426"
                          strokeWidth={2}
                        />
                      )}
                    </Svg>
                  )}
                </View>
              )}
          </Wander>
        </View>
      )}
    </View>
  );
}
