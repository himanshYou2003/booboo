import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { t } from "../../../components/theme";
import type { Standing } from "../../../progress/score";

const medals = [
  { face: "#ffcf54", rim: "#a76611", ink: "#603908" },
  { face: "#dbe7ee", rim: "#647e8b", ink: "#293f4c" },
  { face: "#efa271", rim: "#994c2c", ink: "#552611" },
];

function Rank({ rank }: { rank: number }) {
  const medal = medals[rank - 1];
  if (!medal) return <Text style={styles.rank}>{rank}</Text>;
  return (
    <View style={styles.medal}>
      <Svg width={36} height={42} viewBox="0 0 36 42">
        <Path d="M9 22 3 40l7-3 4 5 5-17Z" fill={t.forest} />
        <Path d="m17 25 5 17 4-5 7 3-6-18Z" fill="#328060" />
        <Circle
          cx={18}
          cy={17}
          r={15.5}
          fill={medal.face}
          stroke={medal.rim}
          strokeWidth={1.5}
        />
        <Circle
          cx={18}
          cy={17}
          r={12}
          fill="none"
          stroke={medal.rim}
          strokeOpacity={0.55}
        />
        <Path
          d="M6 13Q9 5 17 4"
          fill="none"
          stroke={t.paper}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
      <Text
        allowFontScaling={false}
        style={[styles.number, { color: medal.ink }]}
      >
        {rank}
      </Text>
    </View>
  );
}

export function Standings({
  top,
  me,
}: {
  top: Standing[];
  me: Standing | null;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked =
    width / fontScale < 350 || top.some(({ total }) => total >= 100000);
  return (
    <View>
      {top.map(({ name, rank, levels, total }, index) => {
        const current = me?.name === name;
        const planted = `${levels} level${levels === 1 ? "" : "s"} planted`;
        const points = total.toLocaleString("en-US");
        return (
          <View
            key={name}
            accessible
            accessibilityLabel={`Rank ${rank}, ${name}${current ? ", you" : ""}, ${planted}, ${points} points`}
            style={[
              styles.row,
              stacked && styles.stacked,
              index > 0 && styles.divider,
            ]}
          >
            <Rank rank={rank} />
            <View style={styles.player}>
              <View style={styles.identity}>
                <Text style={styles.name} numberOfLines={1}>
                  {name}
                </Text>
                {current && <Text style={styles.you}>You</Text>}
              </View>
              <Text style={styles.levels}>{planted}</Text>
            </View>
            <Text style={[styles.points, stacked && styles.fullWidth]}>
              {points}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 66,
    paddingVertical: 9,
  },
  stacked: { flexWrap: "wrap", rowGap: 2 },
  fullWidth: { width: "100%", maxWidth: "100%" },
  divider: { borderTopWidth: 1, borderTopColor: "rgba(16,69,54,0.15)" },
  medal: { width: 36, height: 42 },
  number: {
    position: "absolute",
    width: 36,
    lineHeight: 34,
    textAlign: "center",
    includeFontPadding: false,
    fontFamily: t.body,
    fontSize: 18,
  },
  rank: {
    width: 36,
    textAlign: "center",
    fontFamily: t.body,
    color: t.muted,
    fontSize: 17,
  },
  player: { flex: 1, minWidth: 0 },
  identity: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { flexShrink: 1, fontFamily: t.body, fontSize: 17, color: t.deep },
  you: {
    fontFamily: t.body,
    fontSize: 12,
    color: t.deep,
    backgroundColor: t.sage,
    borderRadius: 8,
    overflow: "hidden",
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  levels: { fontFamily: t.body, fontSize: 13, color: t.muted },
  points: {
    maxWidth: "36%",
    fontFamily: t.title,
    fontSize: 21,
    fontVariant: ["tabular-nums"],
    color: t.forest,
    textAlign: "right",
  },
});
