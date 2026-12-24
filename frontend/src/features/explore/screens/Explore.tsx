import React, { useState } from "react";
import { Text, View } from "react-native";
import { Puzzle, trails, masterpiece } from "../../../content/catalog";
import { playerLevel } from "../../../progress/levels";
import { Save } from "../../../progress/game";
import { Btn, s } from "../../../components/controls";
import { Pager } from "../../../components/Pager";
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
  const current = React.useMemo(() => playerLevel(save), [save.records]);
  const list = butterfly ? trails : masterpiece;
  const perPage = 24;
  const pages = Math.ceil(list.length / perPage);
  return (
    <>
      <Text style={s.text}>
        {butterfly
          ? "Leave one flower on the butterfly."
          : "Find two solutions. A ring marks your first. Unlock more on the level map."}
      </Text>
      <Pager page={page} pages={pages} turn={turn} />
      <View style={s.row}>
        {list.slice(page * perPage, (page + 1) * perPage).map((p) => {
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
                width: butterfly ? 112 : 62,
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
