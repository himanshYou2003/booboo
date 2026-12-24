import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { Btn, s } from "./controls";
import { ui } from "./layout";
import { t } from "./theme";

type Props = { page: number; pages: number; turn: (n: number) => void };
export function Pager({ page, pages, turn }: Props) {
  return (
    <View style={s.row}>
      <Btn
        title="‹"
        access="Previous page"
        disabled={page === 0}
        action={() => turn(page - 1)}
      />
      <PageJump key={page} page={page} pages={pages} turn={turn} />
      <Btn
        title="›"
        access="Next page"
        disabled={page + 1 >= pages}
        action={() => turn(page + 1)}
      />
    </View>
  );
}

function PageJump({ page, pages, turn }: Props) {
  const [input, edit] = useState<string | null>(null);
  const valid = /^[1-9]\d*$/.test(input ?? "") && Number(input) <= pages;
  function submit() {
    if (!valid) return;
    turn(Number(input) - 1);
    edit(null);
  }
  if (input === null)
    return (
      <Btn
        title={`Page ${page + 1} / ${pages}`}
        access={`Jump to page, page ${page + 1} of ${pages}`}
        icon="down"
        action={() => edit("")}
      />
    );
  return (
    <View style={s.row}>
      <TextInput
        autoFocus
        accessibilityLabel={`Page number from 1 to ${pages}`}
        placeholder={`1–${pages}`}
        placeholderTextColor={t.muted}
        keyboardType="number-pad"
        returnKeyType="go"
        maxLength={String(pages).length}
        value={input}
        onChangeText={edit}
        onSubmitEditing={submit}
        style={[
          ui.input,
          { width: 76, textAlign: "center", paddingHorizontal: 4 },
        ]}
      />
      <Btn
        icon={input ? "next" : "close"}
        access={input ? "Go to page" : "Cancel page jump"}
        disabled={!!input && !valid}
        action={input ? submit : () => edit(null)}
      />
    </View>
  );
}
