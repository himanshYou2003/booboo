import React from "react";
import { Animated, Platform, View } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { Companion } from "../../components/Companion";
import { palettes, Flower } from "../../components/art";
import { guardianPairs, pairIndex } from "./landscape";

const propInk = "#593a38";

export function MidgroundMarketProps({
  props,
  night,
  hasPond,
}: {
  props: readonly string[];
  night: boolean;
  hasPond: boolean;
}) {
  const has = (id: string) => props.includes(id);
  return (
    <>
      {has("tea_pavilion") && (
        <G transform="translate(136 108)">
          {/* Shadow */}
          <Ellipse cx={0} cy={10} rx={26} ry={5} fill="#1f4c46" opacity={0.28} />
          {/* Wooden deck & steps */}
          <Path
            d="M-24 10L-21 4H21L24 10Z"
            fill="#c98952"
            stroke={propInk}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Rect
            x={-20}
            y={-1}
            width={40}
            height={5}
            rx={1.5}
            fill="#e8b274"
            stroke={propInk}
            strokeWidth={1.6}
          />
          {/* Pillars */}
          <Rect
            x={-17}
            y={-20}
            width={4}
            height={20}
            fill="#a45c3c"
            stroke={propInk}
            strokeWidth={1.5}
          />
          <Rect
            x={13}
            y={-20}
            width={4}
            height={20}
            fill="#a45c3c"
            stroke={propInk}
            strokeWidth={1.5}
          />
          {/* Lattice railing */}
          <Path
            d="M-13 -4H-5M5 -4H13M-13 -8H-5M5 -8H13"
            stroke="#8e4f35"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          {/* Tea table & teapot */}
          <Rect x={-6} y={-5} width={12} height={4} rx={1} fill="#8a4b32" />
          <Circle cx={0} cy={-7} r={2.4} fill="#fff2d2" stroke={propInk} strokeWidth={1.1} />
          {/* Hanging warm paper lantern */}
          <Circle
            cx={0}
            cy={-14}
            r={night ? 9 : 5.5}
            fill="#ffe073"
            opacity={night ? 0.45 : 0.25}
          />
          <Path d="M0 -20V-17" stroke={propInk} strokeWidth={1.3} />
          <Ellipse
            cx={0}
            cy={-14}
            rx={3.2}
            ry={4}
            fill="#ffcf63"
            stroke={propInk}
            strokeWidth={1.2}
          />
          {/* Swept gazebo roof */}
          <Path
            d="M-26 -18Q-13 -24 0 -33Q13 -24 26 -18Q12 -20 0 -20Q-12 -20 -26 -18Z"
            fill="#d96b4d"
            stroke={propInk}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M-16 -22Q0 -28 16 -22"
            stroke="#f7b277"
            strokeWidth={1.5}
            fill="none"
            opacity={0.75}
          />
          <Circle
            cx={0}
            cy={-34}
            r={2.5}
            fill="#ffe27a"
            stroke={propInk}
            strokeWidth={1.3}
          />
        </G>
      )}
      {has("stone_bridge") && (
        <G transform="translate(228 134)">
          {/* Subtle stream under bridge when lotus pond isn't unlocked yet */}
          {!hasPond && (
            <Path
              d="M-30 12Q-12 4 4 8T34 12Q18 19 0 18T-30 12Z"
              fill="#68ced6"
              stroke="#d8fff6"
              strokeWidth={1.6}
            />
          )}
          {/* Stone arch body */}
          <Path
            d="M-30 10Q0 -12 30 10L26 14Q0 -1 -26 14Z"
            fill="#d9d5c9"
            stroke={propInk}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {/* Inner arch shadow */}
          <Path
            d="M-24 13Q0 0 24 13"
            stroke="#9a968b"
            strokeWidth={2.4}
            fill="none"
          />
          {/* Stone blocks seam lines */}
          <Path
            d="M-14 4L-12 9M0 -1V4M14 4L12 9"
            stroke="#8a8478"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          {/* Stone railing & posts */}
          <Path
            d="M-27 3Q0 -16 27 3"
            stroke="#c2beb0"
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M-27 3Q0 -16 27 3"
            stroke={propInk}
            strokeWidth={1.5}
            fill="none"
            strokeLinecap="round"
          />
          {[-26, 0, 26].map((px) => (
            <Circle
              key={px}
              cx={px}
              cy={px === 0 ? -7 : 2}
              r={2.8}
              fill="#ebe7dc"
              stroke={propInk}
              strokeWidth={1.4}
            />
          ))}
          {/* Moss tufts along the arch */}
          <Path
            d="M-21 5Q-16 0 -11 3Q-14 7 -21 5ZM10 2Q16 -2 22 4Q16 7 10 2Z"
            fill="#7bc96c"
            stroke="#346c44"
            strokeWidth={1.1}
          />
        </G>
      )}
    </>
  );
}

export function ForegroundMarketProps({
  props,
  night,
}: {
  props: readonly string[];
  night: boolean;
}) {
  const has = (id: string) => props.includes(id);
  return (
    <>
      {has("wind_chimes") && (
        <G transform="translate(318 94)">
          {/* Hanging cord & bamboo crossbar */}
          <Path d="M0 -10V-2" stroke={propInk} strokeWidth={1.8} />
          <Rect
            x={-13}
            y={-3}
            width={26}
            height={4.5}
            rx={2.2}
            fill="#a9d478"
            stroke="#4c6b36"
            strokeWidth={1.5}
          />
          {/* Bamboo chime tubes */}
          {[
            [-9, 15, "#d8ebb4"],
            [-3, 21, "#c2e093"],
            [3, 18, "#d8ebb4"],
            [9, 13, "#c2e093"],
          ].map(([x, len, fill], i) => (
            <G key={i}>
              <Path
                d={`M${x} 1.5V6`}
                stroke="#6b5243"
                strokeWidth={1.1}
              />
              <Rect
                x={Number(x) - 2}
                y={6}
                width={4}
                height={Number(len)}
                rx={1.8}
                fill={String(fill)}
                stroke="#4c6b36"
                strokeWidth={1.2}
              />
            </G>
          ))}
          {/* Wind catcher tag */}
          <Path d="M0 1.5V23" stroke="#d96b4d" strokeWidth={1.1} />
          <Rect
            x={-3.5}
            y={23}
            width={7}
            height={9}
            rx={1.5}
            fill="#ff9e85"
            stroke="#8a3e38"
            strokeWidth={1.1}
          />
        </G>
      )}
      {has("glow_mushrooms") && (
        <G transform="translate(44 176)">
          {/* Soft bioluminescent ground aura */}
          <Ellipse
            cx={0}
            cy={5}
            rx={24}
            ry={9}
            fill="#7af5dc"
            opacity={night ? 0.36 : 0.2}
          />
          {[
            [-14, 4, 0.82],
            [1, 0, 1.05],
            [15, 6, 0.75],
          ].map(([mx, my, s], i) => (
            <G key={i} transform={`translate(${mx} ${my}) scale(${s})`}>
              <Circle
                cx={0}
                cy={-6}
                r={12}
                fill="#8efae4"
                opacity={night ? 0.42 : 0.22}
              />
              <Path
                d="M-3.5 8Q-4 -2 -2 -6H2Q4 -2 3.5 8Z"
                fill="#dffcf4"
                stroke="#296e68"
                strokeWidth={1.5}
              />
              <Path
                d="M-11 -3C-10 -15 10 -15 11 -3Q0 1 -11 -3Z"
                fill="#5ce3cc"
                stroke="#1f5e5b"
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
              <Circle cx={-4} cy={-7} r={1.8} fill="#e8fff9" />
              <Circle cx={3} cy={-9} r={1.5} fill="#e8fff9" />
              <Circle cx={5} cy={-5} r={1.2} fill="#e8fff9" />
            </G>
          ))}
        </G>
      )}
      {has("koi_pond") && (
        <G transform="translate(144 170)">
          {/* Pond bank rim */}
          <Ellipse
            cx={0}
            cy={1}
            rx={34}
            ry={13}
            fill="#a7b89c"
            stroke={propInk}
            strokeWidth={1.8}
          />
          {/* Tranquil water */}
          <Ellipse cx={0} cy={1} rx={30} ry={10.5} fill="#5ec4e6" />
          <Ellipse cx={-2} cy={2} rx={24} ry={7.5} fill="#7ad9f5" opacity={0.65} />
          {/* Gentle water ripples */}
          <Path
            d="M-18 -2Q-11 -4 -4 -2M6 5Q14 3 21 5"
            stroke="#d9fbff"
            strokeWidth={1.4}
            strokeLinecap="round"
            fill="none"
          />
          {/* Lily pads & tiny lotus blossom */}
          <Path
            d="M-18 5A6 3.5 0 1 1 -13 2L-16 4Z"
            fill="#68c96c"
            stroke="#2a6e42"
            strokeWidth={1.1}
          />
          <Path
            d="M17 -3A5.5 3 0 1 1 21 -1L18 -2Z"
            fill="#75d472"
            stroke="#2a6e42"
            strokeWidth={1.1}
          />
          <Circle cx={19} cy={-4} r={2.3} fill="#ffb3cf" stroke="#b54873" strokeWidth={0.9} />
          {/* Two swimming koi fish */}
          <G transform="translate(-4 0) rotate(-8)">
            <Path
              d="M-6 0Q0 -4 7 0Q0 4 -6 0ZM-6 0L-10 -3L-9 0L-10 3Z"
              fill="#ff7b47"
              stroke="#9e3922"
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
            <Circle cx={2} cy={-0.4} r={1.3} fill="#fff7e8" />
          </G>
          <G transform="translate(10 3) rotate(168) scale(0.85)">
            <Path
              d="M-6 0Q0 -4 7 0Q0 4 -6 0ZM-6 0L-10 -3L-9 0L-10 3Z"
              fill="#fff7e8"
              stroke="#9e3922"
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
            <Circle cx={1.5} cy={0} r={1.6} fill="#ff6b4a" />
          </G>
        </G>
      )}
      {has("crystal_fountain") && (
        <G transform="translate(218 174)">
          {/* Radiant glow */}
          <Circle
            cx={0}
            cy={-6}
            r={20}
            fill="#b8eeff"
            opacity={night ? 0.36 : 0.22}
          />
          {/* Stone/crystal basin base */}
          <Ellipse
            cx={0}
            cy={8}
            rx={18}
            ry={6}
            fill="#c9e9f5"
            stroke="#3d6a85"
            strokeWidth={1.7}
          />
          <Ellipse cx={0} cy={7} rx={14} ry={4.2} fill="#74d6f7" />
          {/* Pedestal & upper bowl */}
          <Path
            d="M-5 6L-3 -3H3L5 6Z"
            fill="#e1f6ff"
            stroke="#3d6a85"
            strokeWidth={1.5}
          />
          <Path
            d="M-11 -3H11Q0 4 -11 -3Z"
            fill="#c9e9f5"
            stroke="#3d6a85"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          {/* Faceted crystal spire */}
          <Path
            d="M0 -21L6 -8L0 -3L-6 -8Z"
            fill="#a3e7ff"
            stroke="#366c8c"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <Path d="M0 -21L2 -8L0 -3L-2 -8Z" fill="#eefbff" opacity={0.85} />
          {/* Sparkling water arcs */}
          <Path
            d="M-3 -9Q-12 -10 -12 5M3 -9Q12 -10 12 5"
            stroke="#e0fbff"
            strokeWidth={1.8}
            strokeLinecap="round"
            fill="none"
          />
          {/* Dewdrop star sparkles */}
          {[
            [-13, -14, 0.55],
            [13, -15, 0.5],
            [0, -25, 0.65],
          ].map(([sx, sy, sc], i) => (
            <Path
              key={i}
              transform={`translate(${sx} ${sy}) scale(${sc})`}
              d="M0 -5Q1 -1 5 0Q1 1 0 5Q-1 1 -5 0Q-1 -1 0 -5Z"
              fill="#ffffff"
            />
          ))}
        </G>
      )}
    </>
  );
}

export function Relic({
  level,
  size,
  seed,
}: {
  level: number;
  size: number;
  seed: number;
}) {
  const i = pairIndex(level);
  const shape = guardianPairs[i][1].split(" ")[1];
  const [light, base, edge] = palettes[seed % 8];
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <G
          stroke="#593a38"
          fill="#d9944e"
          strokeWidth={2.4}
          strokeLinejoin="round"
        >
          <Path d="M6 56L10 48H50L54 56Z" />
          {shape === "fountain" ? (
            <>
              <Path d="M23 49L28 31H32L37 49M9 24H51Q30 56 9 24" fill={light} />
              <Path
                d="M12 31Q12 3 30 22Q48 3 48 31M30 22V6"
                stroke="#acfff9"
                strokeWidth={4}
                fill="none"
              />
            </>
          ) : shape === "dial" ? (
            <>
              <Path d="M24 48L29 17H31L36 48Z" />
              <Circle cx={30} cy={19} r={17} fill={light} />
              <Path d="M30 4V34M15 19H45M19 8L41 30M41 8L19 30" stroke={edge} />
            </>
          ) : (
            <>
              <Path d="M10 48V18H16V48ZM44 48V18H50V48Z" />
              {shape === "bell" ? (
                <Path
                  d="M14 39Q20 35 20 21Q30 5 40 21Q40 35 46 39ZM28 40V44H32V40"
                  fill="#ffd652"
                />
              ) : shape === "gate" ? (
                <Path d="M14 48V18H46V48ZM30 48V18" fill={light} />
              ) : null}
              <Path
                fill={base}
                d={
                  shape === "arch"
                    ? "M5 23Q30 -15 55 23H46Q30 1 14 23Z"
                    : shape === "shrine"
                      ? "M2 20L30 2L58 20H37L30 37L23 20Z"
                      : "M4 8Q30 15 56 8L52 18H8Z"
                }
              />
            </>
          )}
        </G>
      </Svg>
      <View
        style={{ position: "absolute", left: size * 0.31, top: size * 0.1 }}
      >
        <Flower seed={seed} layer size={size * 0.38} />
      </View>
    </View>
  );
}
export function Resident({ size, level }: { size: number; level: number }) {
  const kind = guardianPairs[pairIndex(level)][0];
  if (kind !== "crown") return <Companion id={kind} size={size} happy />;
  return (
    <View>
      <Companion id="butterfly" size={size} happy />
      <Svg
        width={size}
        height={size}
        style={{ position: "absolute" }}
        viewBox="0 0 60 60"
      >
        <Path
          d="M16 3L24 11L30 1L36 11L44 3L41 19H19Z"
          fill="#ffdb58"
          stroke="#94502c"
          strokeWidth={2}
        />
      </Svg>
    </View>
  );
}

export function Evolution({ tier, size }: { tier: number; size: number }) {
  if (!tier) return null;
  const w = size * 1.4;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: (size - w) / 2,
        top: (size - w) / 2,
      }}
    >
      <Svg width={w} height={w} viewBox="0 0 100 100">
        {tier === 2 &&
          Array.from({ length: 8 }, (_, i) => (
            <Ellipse
              key={i}
              cx={50}
              cy={25}
              rx={13}
              ry={18}
              fill="#ffa1cc"
              stroke="#b54278"
              strokeWidth={2}
              transform={`rotate(${i * 45} 50 50)`}
            />
          ))}
        {tier === 4 && (
          <Ellipse
            cx={50}
            cy={17}
            rx={23}
            ry={7}
            fill="none"
            stroke="#ffd339"
            strokeWidth={5}
          />
        )}
        {tier !== 2 &&
          [false, true].map((side) => (
            <G
              key={String(side)}
              transform={side ? "translate(100 0) scale(-1 1)" : undefined}
              strokeWidth={2}
              strokeLinejoin="round"
            >
              {tier === 1 ? (
                <Path
                  d="M44 74Q8 84 5 52Q28 52 44 74Z"
                  fill="#62d766"
                  stroke="#246242"
                />
              ) : tier === 3 ? (
                <Path
                  d="M40 56Q5 6 4 38Q3 52 20 56Q-1 67 20 78L42 66Z"
                  fill="#7de9de"
                  stroke="#19646f"
                />
              ) : (
                <Path
                  d="M39 72Q8 80 12 66L4 54L12 52L3 28L40 49Z"
                  fill="#fcf7bd"
                  stroke="#cf843c"
                />
              )}
              {tier >= 3 && (
                <Path
                  d="M11 42L29 53M15 68L29 60"
                  stroke="#fff"
                  strokeWidth={4}
                />
              )}
            </G>
          ))}
      </Svg>
    </View>
  );
}

export function Wander({
  children,
  scale,
  hidden,
  reduced,
}: {
  children: React.ReactNode;
  scale: number;
  hidden?: number;
  reduced: boolean;
}) {
  const [clock] = React.useState(() => new Animated.Value(0));
  const [reveal] = React.useState(() => new Animated.Value(0));
  React.useEffect(() => {
    clock.setValue(0);
    reveal.setValue(reduced ? 1 : 0);
    if (reduced) return;
    const settings = {
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    };
    const walk = Animated.loop(
      Animated.timing(clock, { ...settings, toValue: 1, duration: 9200 }),
    );
    const find = Animated.timing(reveal, {
      ...settings,
      toValue: 1,
      duration: 570,
      delay: 840,
    });
    walk.start();
    if (hidden !== undefined) find.start();
    return () => {
      walk.stop();
      find.stop();
    };
  }, [clock, reveal, reduced, hidden]);
  const interpolate = (outputRange: number[]) =>
    clock.interpolate({
      inputRange: [
        0, 0.1, 0.17, 0.22, 0.27, 0.34, 0.44, 0.53, 0.63, 0.72, 0.84, 0.91, 1,
      ],
      outputRange,
    });
  const x = interpolate(
    [0, 14, 42, 44, 44, 44, 22, 0, -25, -43, -43, -22, 0].map((x) => x * scale),
  );
  const y = interpolate(
    [0, -10, 0, 10, 1, 10, 0, -11, -3, 0, 10, -7, 0].map((y) => y * scale),
  );
  const spin = interpolate([0, 5, 0, 15, -6, 13, 0, 0, -6, 0, -14, 0, 0]);
  return (
    <Animated.View
      style={{
        transform: [
          { translateX: x },
          { translateY: y },
          {
            rotate: spin.interpolate({
              inputRange: [-15, 15],
              outputRange: ["-15deg", "15deg"],
            }),
          },
        ],
      }}
    >
      {children}
      {hidden !== undefined && (
        <Animated.View
          style={{
            position: "absolute",
            top: -34 * scale,
            right: -14 * scale,
            opacity: reveal,
            transform: [
              {
                scale: reveal.interpolate({
                  inputRange: [0, 0.7, 1],
                  outputRange: [0.1, 1.3, 1],
                }),
              },
            ],
          }}
        >
          <Flower size={37 * scale} seed={hidden} layer />
        </Animated.View>
      )}
    </Animated.View>
  );
}
