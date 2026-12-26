import React from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { Flower, name } from "../../components/art";
import { label, points, x, y } from "../../engine/puzzle";
import type { Trophy } from "../../engine/trophies";

type Props = { trophy: Trophy; size: number; reduced?: boolean };
const brass = "#844313";
const gold = "#ffcf49";
const light = "#fff6bd";
const leaves = "M0 0Q-10 3 -13 -4Q-4 -6 0 0Q4 -6 13 -4Q10 3 0 0Z";

// Keep the board's up direction. Two cells on one line have separate gems.
function rays({ finish, mask }: Trophy) {
  return points(mask)
    .map((cell) => {
      const dx = x(cell) - x(finish);
      const dy = y(cell) - y(finish);
      const angle = Math.atan2(dx, -dy);
      return {
        cell,
        angle,
        distance: Math.max(Math.abs(dx), Math.abs(dy)),
      };
    })
    .sort((a, b) => b.distance - a.distance);
}

export function trophyLabel(trophy: Trophy) {
  return [
    "Level " + trophy.level,
    name(trophy.seed),
    trophy.perfect ? "Shortest solution" : "Winning solution",
    "Merges " + trophy.counts.join(", then "),
    "Finish at " + label(trophy.finish),
    "Final flowers at " + points(trophy.mask).map(label).join(", "),
  ].join(". ");
}

function Stem({ trophy, size }: Props) {
  const { counts, perfect } = trophy;
  const outline = perfect ? brass : "#155248";
  const fill = perfect ? gold : "#abe972";
  const step = Math.min(14, 37 / Math.max(1, counts.length - 1));
  const top = 155 - (step * (counts.length - 1)) / 2;
  return (
    <Svg width={size} height={size} viewBox="0 0 180 180">
      <Ellipse cx={90} cy={176} rx={24} ry={4} fill="#17352f" opacity={0.16} />
      <Path
        d="M90 103V175"
        stroke={outline}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <Path
        d="M90 103V175"
        stroke={fill}
        strokeWidth={4.3}
        strokeLinecap="round"
      />
      {counts.map((n, i) => (
        <G
          key={i}
          transform={`translate(90 ${top + i * step}) scale(1 ${Math.min(1.45, step / 6)})`}
        >
          <Path
            d={`M${-14 * (n / 2 - 1)} 0H${14 * (n / 2 - 1)}`}
            stroke={outline}
            strokeWidth={2}
          />
          {Array.from({ length: n / 2 }, (_, j) => (
            <Path
              key={j}
              d={leaves}
              transform={`translate(${(j - n / 4 + 0.5) * 28} 0)`}
              stroke={outline}
              strokeWidth={1.2}
              fill={fill}
            />
          ))}
        </G>
      ))}
    </Svg>
  );
}

function Crown({ trophy, size }: Props) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 180 180">
        <G transform="translate(90 67)">
          <Circle
            r={52}
            stroke={brass}
            strokeWidth={3.4}
            fill="#fff6cc"
            fillOpacity={0.84}
          />
          <Circle r={52} stroke={light} strokeWidth={1.8} fill="none" />
          <Circle
            r={48}
            stroke="#cc8b27"
            strokeDasharray="1 4"
            strokeWidth={2}
            fill="none"
          />
          {rays(trophy).map(({ cell, angle, distance }) => {
            const radius = distance === 1 ? 53 : 61;
            return (
              <G key={cell} transform={`rotate(${(angle * 180) / Math.PI})`}>
                <Path d={`M0 -36V-${radius}`} stroke={brass} strokeWidth={5} />
                <Path d={`M0 -36V-${radius}`} stroke={gold} strokeWidth={2.6} />
                <G transform={`translate(0 -${radius})`}>
                  <Path
                    d="M0 -4.6L4.6 0L0 4.6L-4.6 0Z"
                    stroke={brass}
                    strokeWidth={1.5}
                    fill={gold}
                  />
                  <Path d="M0 -4L2.8 0H0L-2.8 0Z" fill="#fffce4" />
                </G>
              </G>
            );
          })}
        </G>
      </Svg>
      <View
        style={{
          position: "absolute",
          left: (size * 38) / 180,
          top: (size * 15) / 180,
        }}
      >
        <Flower seed={trophy.seed} size={(size * 104) / 180} layer />
      </View>
    </View>
  );
}

export function TrophyFlower(props: Props) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={trophyLabel(props.trophy)}
      style={{ width: props.size, height: props.size }}
    >
      <Stem {...props} />
      <View style={StyleSheet.absoluteFill}>
        <Crown {...props} />
      </View>
    </View>
  );
}

// A single clock folds the final merge into the flower's rim, then grows
// each row of leaves down to the root. No loop or delayed navigation.
export function TrophyReveal({ trophy, size, reduced = false }: Props) {
  const progress = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (reduced) return;
    progress.setValue(0);
    const motion = Animated.timing(progress, {
      toValue: 1,
      duration: 1550,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    motion.start();
    return () => motion.stop();
  }, [progress, reduced, trophy.seed]);
  if (reduced) return <TrophyFlower trophy={trophy} size={size} />;
  const scale = progress.interpolate({
    inputRange: [0, 0.24, 0.52, 0.68, 1],
    outputRange: [0.04, 0.16, 1.07, 1, 1],
  });
  const growth = progress.interpolate({
    inputRange: [0, 0.48, 0.96, 1],
    outputRange: [0, 0, 1, 1],
  });
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={trophyLabel(trophy)}
      style={{ width: size, height: size }}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: growth,
            transform: [
              {
                translateY: growth.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-size * 0.18, 0],
                }),
              },
              { scaleY: growth },
            ],
          },
        ]}
      >
        <Stem trophy={trophy} size={size} />
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: progress.interpolate({
              inputRange: [0, 0.25, 0.52, 1],
              outputRange: [1, 1, 0, 0],
            }),
            transform: [
              { translateY: (-size * 23) / 180 },
              {
                scale: progress.interpolate({
                  inputRange: [0, 0.2, 0.52, 1],
                  outputRange: [1, 1, 0.05, 0.05],
                }),
              },
            ],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox="-90 -90 180 180">
          {rays(trophy).map(({ cell, angle, distance }) => (
            <G key={cell} transform={`rotate(${(angle * 180) / Math.PI})`}>
              <Path
                d={`M0 0V-${30 * distance}`}
                stroke="#277b61"
                strokeDasharray="4 3"
                strokeWidth={2}
              />
              <Circle cy={-30 * distance} r={8} fill={gold} stroke={brass} />
              <Circle cy={-30 * distance} r={4} fill={light} />
            </G>
          ))}
        </Svg>
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [
              {
                translateY: scale.interpolate({
                  inputRange: [0, 1],
                  outputRange: [(-size * 23) / 180, 0],
                }),
              },
              { scale },
            ],
          },
        ]}
      >
        <Crown trophy={trophy} size={size} />
      </Animated.View>
    </View>
  );
}
