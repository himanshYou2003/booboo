import React, { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { t } from "../../components/theme";
import { ComicArt } from "./ComicArt";
import { visiblePanels, type Book, type Panel } from "./comics";

const ink = "#182636";
const yellow = "#ffda65";
const Beat = React.memo(function Beat({
  panel,
  index,
  book,
  chapter,
  transcript,
}: {
  panel: Panel;
  index: number;
  book: Book;
  chapter: number;
  transcript: boolean;
}) {
  const speech = panel.kind === "speech";
  if (transcript)
    return (
      <Text selectable style={[s.line, speech && s.quote]}>
        {panel.text}
      </Text>
    );
  if (panel.kind === "letter")
    return (
      <View style={s.envelope}>
        <View style={s.letter}>
          <Text selectable style={s.hand}>
            {panel.text}
          </Text>
        </View>
      </View>
    );
  const right = index % 2 === 1;
  return (
    <View style={s.frame}>
      <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          aspectRatio: index === 0 ? 1.84 : 2.25,
          width: "100%",
          overflow: "hidden",
        }}
      >
        <ComicArt
          id={book.id}
          chapter={chapter}
          index={index}
          text={panel.text}
        />
      </View>
      {speech ? (
        <View
          style={[s.bubble, { alignSelf: right ? "flex-end" : "flex-start" }]}
        >
          <View style={[s.tip, right ? { right: "22%" } : { left: "22%" }]} />
          <Text selectable style={[s.line, s.dialogue]}>
            {panel.text}
          </Text>
        </View>
      ) : (
        <View style={s.narrator}>
          <Text selectable style={s.line}>
            {panel.text}
          </Text>
        </View>
      )}
    </View>
  );
});

type Props = {
  book: Book;
  chapter: number;
  choice?: number;
  transcript: boolean;
  position: number;
  onPosition: (index: number) => void;
  choose: (index: number) => void;
  children: React.ReactNode;
};

export function ComicStrip({
  book,
  chapter,
  choice,
  transcript,
  position,
  onPosition,
  choose,
  children,
}: Props) {
  const scroll = useRef<ScrollView>(null);
  const offsets = useRef(new Map<number, number>());
  const target = useRef(position);
  const last = useRef(position);
  const beats = visiblePanels(book, chapter, choice);
  const restore = () => {
    const y = offsets.current.get(target.current);
    if (target.current > 0 && y !== undefined) {
      target.current = 0;
      scroll.current?.scrollTo({ y: y - 10, animated: false });
    }
  };
  return (
    <ScrollView
      ref={scroll}
      style={{ flex: 1 }}
      contentContainerStyle={s.strip}
      onContentSizeChange={restore}
      scrollEventThrottle={100}
      onScroll={(e) => {
        // Web can deliver a final delayed scroll after navigating away.
        if (!scroll.current || target.current > 0) return;
        const y = e.nativeEvent.contentOffset.y;
        let next = 0;
        for (const { index } of beats)
          if ((offsets.current.get(index) ?? Infinity) <= y + 44) next = index;
        if (next !== last.current) {
          last.current = next;
          onPosition(next);
        }
      }}
    >
      <View style={s.heading}>
        <Text style={s.count}>
          CHAPTER {chapter + 1} / {book.chapters.length}
        </Text>
        <Text accessibilityRole="header" style={s.title}>
          {book.chapters[chapter].title}
        </Text>
        <Text style={s.subtitle}>{book.title}</Text>
      </View>
      {beats.map(({ panel, index }) => (
        <View
          key={index}
          onLayout={(e) => {
            offsets.current.set(index, e.nativeEvent.layout.y);
            if (target.current === index) requestAnimationFrame(restore);
          }}
        >
          {panel.kind === "choice" ? (
            <View style={s.choice}>
              <Text style={[s.count, { alignSelf: "flex-start" }]}>
                YOUR TURN
              </Text>
              {!!panel.text && (
                <Text style={[s.line, { color: "#fff" }]}>{panel.text}</Text>
              )}
              {panel.options?.map((text, i) => (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityState={{ selected: choice === i }}
                  onPress={() => choose(i)}
                  style={({ pressed }) => [
                    s.answer,
                    {
                      backgroundColor: i === choice ? yellow : "#fffdf3",
                      opacity: pressed ? 0.72 : 1,
                    },
                  ]}
                >
                  <Text style={s.line}>
                    {choice === i ? "✓  " : ""}
                    {text}
                  </Text>
                </Pressable>
              ))}
              <Text style={s.hint}>
                {choice === undefined
                  ? "Choose a reply or scroll on. You can decide later."
                  : "Remembered on this device. Tap another reply to change it."}
              </Text>
            </View>
          ) : (
            <Beat {...{ book, chapter, index, panel, transcript }} />
          )}
        </View>
      ))}
      {children}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  strip: {
    paddingHorizontal: 15,
    paddingBottom: 46,
    gap: 17,
    width: "100%",
    alignSelf: "center",
    maxWidth: 580,
  },
  heading: { alignItems: "center", paddingTop: 23, paddingBottom: 4, gap: 7 },
  title: {
    fontFamily: "BloomDisplay",
    fontSize: 29,
    color: ink,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: t.body,
    fontSize: 15,
    color: "#534d46",
    textAlign: "center",
  },
  count: {
    fontFamily: t.body,
    letterSpacing: 1.6,
    fontSize: 12,
    color: ink,
    backgroundColor: yellow,
    paddingVertical: 4,
    paddingHorizontal: 9,
    fontWeight: "900",
    transform: [{ rotate: "-1.5deg" }],
  },
  envelope: {
    padding: 24,
    backgroundColor: "#20344a",
    borderWidth: 3,
    borderColor: ink,
  },
  letter: {
    padding: 24,
    transform: [{ rotate: "-3deg" }],
    backgroundColor: "#fff5d7",
    boxShadow: "4px 6px 0 #101c29",
    borderColor: "#d9aa63",
    borderWidth: 2,
  },
  hand: {
    fontFamily: t.title,
    fontStyle: "italic",
    fontSize: 22,
    color: "#214d70",
    lineHeight: 34,
  },
  frame: {
    borderColor: ink,
    borderWidth: 3,
    backgroundColor: "#faf5e6",
    boxShadow: "3px 4px 0 #182636",
  },
  line: { fontFamily: t.body, fontSize: 17, lineHeight: 24, color: ink },
  narrator: {
    padding: 14,
    borderTopWidth: 2,
    borderColor: ink,
    backgroundColor: "#fff1c5",
  },
  quote: {
    fontFamily: t.title,
    paddingLeft: 12,
    borderLeftWidth: 3,
    borderColor: ink,
  },
  dialogue: { textAlign: "center", fontWeight: "800" },
  bubble: {
    maxWidth: "92%",
    marginHorizontal: 10,
    marginBottom: 10,
    marginTop: -16,
    paddingVertical: 13,
    paddingHorizontal: 19,
    borderWidth: 2.5,
    borderRadius: 29,
    borderColor: ink,
    backgroundColor: "white",
  },
  tip: {
    position: "absolute",
    top: -11,
    width: 19,
    height: 19,
    backgroundColor: "white",
    transform: [{ rotate: "45deg" }],
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderColor: ink,
  },
  choice: { backgroundColor: ink, padding: 15, gap: 13, borderRadius: 5 },
  answer: { padding: 13, borderRadius: 12, minHeight: 48 },
  hint: { fontFamily: t.body, fontSize: 13, color: "#eae6da" },
});
