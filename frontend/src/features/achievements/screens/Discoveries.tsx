import React from "react";
import { View, Text } from "react-native";
import { campaign, meadow } from "../../../content/catalog";
import { Heading, ui } from "../../../components/layout";
import { s } from "../../../components/controls";
import { t } from "../../../components/theme";
const goals = [
  [1, "Butterfly melodies"],
  [2, "Cross two plants"],
  [3, "Moonlight & visitors"],
  [5, "Secret Garden & Play garden"],
  [10, "Fireflies"],
  [20, "Shooting stars"],
  [30, "Lower octave"],
  [40, "Drifting petals"],
  [50, "Aurora"],
  [60, "Meadow finale"],
] as const;
export function Discoveries({ n }: { n: number }) {
  return (
    <>
      <Heading
        title="Discoveries"
        label={n + " / " + campaign.length + " planted"}
      />
      {goals.map(([count, title]) => (
        <View
          key={count}
          style={[
            ui.tile,
            { backgroundColor: count <= n ? t.sage : "#efefe7" },
          ]}
        >
          <Text style={s.text}>{count <= n ? "✓" : count}</Text>
          <Text style={[ui.lead, { flex: 1 }]}>{title}</Text>
        </View>
      ))}
      <Text style={ui.small}>
        {meadow(Math.max(0, Math.ceil(n / 10) - 1))} · A new meadow opens every
        ten plants.
      </Text>
    </>
  );
}
