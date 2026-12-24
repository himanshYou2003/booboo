import React, { useRef, useState } from "react";
import { Text, View, useWindowDimensions, Vibration } from "react-native";
import { mask, matches, points } from "../../../engine/puzzle";
import { campaign } from "../../../content/catalog";
import { Board } from "./Board";
import { Bloom } from "./Bloom";
import { Flower } from "../../../components/art";
import { s, Btn } from "../../../components/controls";
import { Heading, ui } from "../../../components/layout";
import { play } from "../../../platform/audio";
import type { ScreenProps } from "../../../hooks/useGame";

// A non-scoring demonstration beyond the largest published Classic fusion.
const puzzle = {
  ...campaign[0],
  key: "fusion",
  board: mask([0, 2, 4, 6, 10, 14, 18, 20, 22, 24]),
};
export function Legendary({ save, set, go, reduced }: ScreenProps) {
  const size = Math.min(355, useWindowDimensions().width - 70);
  const keyboardMove = useRef(false);
  const [hint, point] = useState(-1);
  const [result, finish] = useState(0);
  return (
    <>
      <Heading title="Legendary Bloom" label="Fusion challenge · Unranked" />
      {result === 10 ? (
        <View style={s.panel}>
          {reduced ? (
            <Flower layer seed={55199} size={170} />
          ) : (
            <Bloom seed={55199} size={170} power={10} />
          )}
          <Text style={s.heading}>Five pairs, one tap!</Text>
          <Text style={ui.small}>
            A golden sun now shines over your garden.
          </Text>
          <Btn active title="See my garden" action={() => go("living")} />
        </View>
      ) : (
        <>
          <Text style={s.text}>
            Find the one spot that gathers all ten flowers.
          </Text>
          <Board
            p={puzzle}
            run={{ path: [], guided: false }}
            size={size}
            hint={hint}
            pair={[]}
            reduced={reduced}
            keyboardMove={keyboardMove}
            commit={(c) => {
              const n = points(matches(puzzle.board, c)).length;
              finish(n);
              if (save.sound) play(c, n >= 4, n >= 8, n);
              if (save.vibrate) Vibration.vibrate(n * 4);
              if (n === 10)
                set((prev) => ({
                  ...prev,
                  world: { ...prev.world, peak: 10 },
                }));
            }}
          />
          <Text style={ui.small}>
            {result
              ? result + " flowers gathered. Try again."
              : "Look for five lines through the same spot."}
          </Text>
          <Btn title="Hint" action={() => point(12)} />
        </>
      )}
    </>
  );
}
