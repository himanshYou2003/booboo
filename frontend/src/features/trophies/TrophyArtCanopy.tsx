import React from "react";
import { Animated, Easing, Platform, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

const spark = "M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7";
const arc = (x: number) => 36 + 90 * ((x - 180) / 174) ** 2;

// Plot IDs are centre-first. Light the canopy in visual order instead.
export function TrophyCanopy({
  width,
  plots,
  reduced,
}: {
  width: number;
  plots: number[][];
  reduced: boolean;
}) {
  const progress = React.useRef(new Animated.Value(0)).current;
  const nodes = plots.slice().sort(([a], [b]) => a - b);
  const [first] = nodes[0],
    [last] = nodes[nodes.length - 1];
  const root = nodes.reduce((line, [x, y], i) => {
    if (i === 0) return `M${x} ${y + 30}`;
    const [px, py] = nodes[i - 1];
    return line + `Q${(px + x) / 2} ${Math.max(py, y) + 46} ${x} ${y + 30}`;
  }, "");
  const canopy = `M${first} ${arc(first)}Q${(first + last) / 2} ${2 * arc((first + last) / 2) - (arc(first) + arc(last)) / 2} ${last} ${arc(last)}`;
  const scale = width / 360;
  React.useEffect(() => {
    if (reduced) return;
    progress.setValue(0);
    const sweep = Animated.timing(progress, {
      toValue: 1,
      duration: 2150,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    sweep.start();
    return () => sweep.stop();
  }, [progress, reduced, first, last]);
  const steps = Array.from({ length: 17 }, (_, i) => i / 16);
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <Svg width={width} height={254 * scale} viewBox="0 0 360 254">
        <G fill="none">
          <Path d={root} stroke="#85481a" strokeWidth={4} />
          <Path d={root} stroke="#ffe78a" strokeWidth={2} />
          <Path d={canopy} stroke="#b4571b" strokeWidth={3} opacity={0.64} />
          <Path d={canopy} stroke="#fff8a6" strokeWidth={1.7} />
        </G>
        {nodes.map(([x, y]) => (
          <G key={x}>
            <Path
              d={`M${x} ${arc(x) + 10}L${x} ${y - 40}`}
              stroke="#fffabe"
              strokeWidth={1.6}
              strokeDasharray="2 6"
              fill="none"
            />
            <G transform={`translate(${x} ${arc(x)})`}>
              <Circle r={14} fill="#fff0ab" opacity={0.28} />
              <Circle r={8} fill="#ffbe37" stroke="#a75e1a" strokeWidth={1.5} />
              <Path d={spark} fill="#fffce7" />
            </G>
          </G>
        ))}
      </Svg>
      {!reduced && (
        <Animated.View
          style={{
            position: "absolute",
            left: -12 * scale,
            top: -12 * scale,
            opacity: progress.interpolate({
              inputRange: [0, 0.1, 0.9, 1],
              outputRange: [0, 1, 1, 0],
            }),
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [first * scale, last * scale],
                }),
              },
              {
                translateY: progress.interpolate({
                  inputRange: steps,
                  outputRange: steps.map(
                    (t) => arc(first + (last - first) * t) * scale,
                  ),
                }),
              },
            ],
          }}
        >
          <Svg width={24 * scale} height={24 * scale} viewBox="-12 -12 24 24">
            <Circle r={12} fill="#fff975" opacity={0.44} />
            <Path
              d={spark}
              transform="scale(1.7)"
              fill="#fff"
              stroke="#f3aa2d"
              strokeWidth={0.6}
            />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}
