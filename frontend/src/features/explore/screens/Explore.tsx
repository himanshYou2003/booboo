import React, { useState } from "react";
import { Text, View } from "react-native";
import { Puzzle, trails, masterpiece } from "../../../content/catalog";
import { playerLevel } from "../../../progress/levels";
import { Save } from "../../../progress/game";
import { Btn, s } from "../../../components/controls";
import { t } from "../../../components/theme";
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
  const current = playerLevel(save);
  const list = butterfly ? trails : masterpiece;
  return (
    <>
      <Text style={s.text}>
        {butterfly
          ? "Leave one flower on the butterfly."
          : "Find two solutions. A ring marks your first. Unlock more on the level map."}
      </Text>
      <View style={s.row}>
        <Btn
          title="‹"
          access="Previous page"
          disabled={page === 0}
          action={() => turn(page - 1)}
        />
        <Text style={s.text}>
          Page {page + 1} / {Math.ceil(list.length / 40)}
        </Text>
        <Btn
          title="›"
          access="Next page"
          disabled={(page + 1) * 40 >= list.length}
          action={() => turn(page + 1)}
        />
      </View>
      <View style={s.row}>
        {list.slice(page * 40, page * 40 + 40).map((p) => {
          const count = save.records[p.key]?.flowers.length ?? 0;
          const locked = !butterfly && !count && p.i + 1 > current;
          return (
            <Btn
              disabled={locked}
              key={p.key}
              access={
                locked
                  ? p.title + ", locked"
                  : p.title +
                    ", " +
                    count +
                    (count === 1 ? " solution" : " solutions")
              }
              title={
                String(p.i + 1) +
                (p.target === undefined ? "" : " · " + label(p.target))
              }
              active={count >= (!butterfly ? 2 : 1)}
              style={{
                width: butterfly ? 94 : 49,
                paddingHorizontal: 0,
                ...(!butterfly && count === 1
                  ? {
                      backgroundColor: t.gold,
                      borderWidth: 3,
                      borderColor: t.forest,
                    }
                  : {}),
              }}
              action={() => start(p)}
            />
          );
        })}
      </View>
    </>
  );
}
