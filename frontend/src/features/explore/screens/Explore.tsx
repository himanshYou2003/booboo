import React, { useState } from "react";
import { Text, View } from "react-native";
import { Puzzle, trails, masterpiece } from "../../../content/catalog";
import { Save } from "../../../progress/game";
import { Btn, s } from "../../../components/controls";
import { label } from "../../../engine/puzzle";
export function Explore({
  save,
  start,
  mode,
}: {
  save: Save;
  start: (p: Puzzle) => void;
  mode: "trails" | "masterpiece";
}) {
  const [page, turn] = useState(0);
  const butterfly = mode === "trails";
  const list = butterfly ? trails : masterpiece;
  return (
    <>
      <Text style={s.text}>
        {butterfly
          ? "Leave one flower on the butterfly."
          : "Find two different solutions. A ring marks your first."}
      </Text>
      <View style={s.row}>
        <Btn title="‹" disabled={page === 0} action={() => turn(page - 1)} />
        <Text style={s.text}>
          Page {page + 1} / {Math.ceil(list.length / 40)}
        </Text>
        <Btn
          title="›"
          disabled={(page + 1) * 40 >= list.length}
          action={() => turn(page + 1)}
        />
      </View>
      <View style={s.row}>
        {list.slice(page * 40, page * 40 + 40).map((p) => {
          const count = save.records[p.key]?.flowers.length ?? 0;
          return (
            <Btn
              key={p.key}
              title={
                String(p.i + 1) +
                (p.target === undefined ? "" : " · " + label(p.target))
              }
              active={count >= (!butterfly ? 2 : 1)}
              style={{
                width: butterfly ? 94 : 49,
                paddingHorizontal: 0,
                borderWidth: count ? 2 : 0,
                borderColor: "#408668",
              }}
              action={() => start(p)}
            />
          );
        })}
      </View>
    </>
  );
}
