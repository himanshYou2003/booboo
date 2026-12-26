import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Companion } from "../../components/Companion";
import { t } from "../../components/theme";
import { companionFor, type CompanionId } from "../../content/companions";
import { isCompanionUnlocked } from "../../content/market";
import type { Save } from "../../progress/game";
import { books, bookFor, type Book } from "./comics";
import { ComicArt } from "./ComicArt";
import { ComicStrip } from "./ComicStrip";
import { useStoryProgress, type Bookmark } from "./useStoryProgress";

const ink = "#182636",
  yellow = "#ffda65",
  paper = "#fffaf0";
type Props = { save: Save; name?: string };
type Progress = ReturnType<typeof useStoryProgress>;
const pressed = ({ pressed }: { pressed: boolean }) => ({
  opacity: pressed ? 0.65 : 1,
});

function Action({
  label,
  run,
  primary = false,
}: {
  label: string;
  run: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={run}
      style={(p) => [s.action, primary && s.primary, pressed(p)]}
    >
      <Text style={[s.label, primary && { color: "#fff" }]}>{label}</Text>
    </Pressable>
  );
}

function memory(book: Book, mark?: Bookmark) {
  return mark &&
    mark.completed.length === book.chapters.length &&
    mark.choice != null
    ? book.memories[mark.choice]
    : undefined;
}

export function GardenStories({ save, name }: Props) {
  const state = useStoryProgress(name);
  const [open, setOpen] = useState(false);
  const book = bookFor(save.companion ?? "pip");
  const echo = memory(book, state.progress[book.id]);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Companion comics"
        onPress={() => setOpen(true)}
        style={(p) => [s.banner, pressed(p)]}
      >
        <View style={s.portrait}>
          <Companion id={book.id} size={47} happy />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={s.bannerTitle}>Companion comics</Text>
          <Text style={s.bannerText}>
            {echo ?? "The Blue Thread  ·  20 stories"}
          </Text>
        </View>
        <Text style={{ fontSize: 25, color: yellow }}>›</Text>
      </Pressable>
      {open && (
        <Library save={save} state={state} close={() => setOpen(false)} />
      )}
    </>
  );
}

export function MarketComic({
  save,
  name,
  id,
  close,
}: Props & { id: CompanionId; close: () => void }) {
  const state = useStoryProgress(name);
  return <Library save={save} state={state} initial={id} close={close} />;
}

function Library({
  save,
  state,
  initial,
  close,
}: {
  save: Save;
  state: Progress;
  initial?: CompanionId;
  close: () => void;
}) {
  const [active, setActive] = useState(initial);
  const [directory, setDirectory] = useState(false);
  const [text, setText] = useState(false);
  const { ready, error, progress, update } = state;
  // Opening a book also sets Continue when the reader stays on panel one.
  React.useEffect(() => {
    if (active && ready) update(active, {});
  }, [active, ready, update]);
  const book = active && bookFor(active);
  const mark = active && progress[active];
  const owned = !!active && isCompanionUnlocked(save, active);
  const chapter = owned ? (mark?.chapter ?? 0) : 0;
  function back() {
    if (directory) setDirectory(false);
    else if (book && !initial) setActive(undefined);
    else close();
  }
  function go(index: number, complete = false) {
    if (!book || (!owned && index > 0)) return;
    update(book.id, {
      chapter: index,
      panel: 0,
      completed: complete ? [chapter] : [],
    });
    setDirectory(false);
  }
  const latest = books
    .filter((b) => progress[b.id])
    .sort((a, b) => progress[b.id]!.updated - progress[a.id]!.updated)[0];
  const { width, fontScale } = useWindowDimensions();
  const coverWidth = width < 345 || fontScale > 1.25 ? "100%" : "48%";
  return (
    <Modal visible onRequestClose={back} animationType="none">
      <SafeAreaView style={s.page}>
        <View style={s.bar}>
          <Action
            label={
              directory ? "‹ Read" : book && !initial ? "‹ Library" : "Close"
            }
            run={back}
          />
          <Text numberOfLines={1} style={s.barTitle}>
            {active ? companionFor(active).name : "Comics"}
          </Text>
          {book && (
            <Action
              label={text ? "Comic" : "Text"}
              run={() => setText(!text)}
            />
          )}
          {book && (
            <Action
              label={directory ? "Close" : "Chapters"}
              run={directory ? close : () => setDirectory(true)}
            />
          )}
        </View>
        {error && (
          <Text accessibilityRole="alert" style={s.notice}>
            Bookmarks couldn’t be saved on this device.
          </Text>
        )}
        {!ready ? (
          <Text style={s.notice}>Opening books…</Text>
        ) : book ? (
          directory ? (
            <ScrollView contentContainerStyle={s.list}>
              <Text accessibilityRole="header" style={s.head}>
                {book.title}
              </Text>
              {!owned && (
                <Text style={s.copy}>
                  Read the opening free. Unlock {companionFor(book.id).name} in
                  Garden Market for the full comic.
                </Text>
              )}
              {book.chapters.map((c, i) => (
                <Pressable
                  accessibilityRole="button"
                  key={i}
                  disabled={!owned && i > 0}
                  accessibilityState={{ disabled: !owned && i > 0 }}
                  onPress={() => go(i)}
                  style={(p) => [
                    s.entry,
                    !owned && i > 0 && { backgroundColor: "#e7e2d9" },
                    pressed(p),
                  ]}
                >
                  <Text style={s.number}>{String(i + 1).padStart(2, "0")}</Text>
                  <Text style={[s.copy, { flex: 1 }]}>{c.title}</Text>
                  <Text style={s.label}>
                    {!owned && i > 0
                      ? "Locked"
                      : mark?.completed.includes(i)
                        ? "Read"
                        : "›"}
                  </Text>
                </Pressable>
              ))}
              {memory(book, mark) && (
                <View style={s.memory}>
                  <Text style={s.kicker}>GARDEN MEMORY</Text>
                  <Text style={s.copy}>{memory(book, mark)}</Text>
                </View>
              )}
              <Action label="Close reader" run={close} />
            </ScrollView>
          ) : (
            <ComicStrip
              key={book.id + "-" + chapter + "-" + text}
              book={book}
              chapter={chapter}
              transcript={text}
              position={mark?.chapter === chapter ? mark.panel : 0}
              choice={mark?.choice}
              choose={(choice) => update(book.id, { chapter, choice })}
              onPosition={(panel) => update(book.id, { chapter, panel })}
            >
              <View style={{ gap: 9, paddingTop: 12 }}>
                {owned && chapter + 1 < book.chapters.length ? (
                  <Action
                    primary
                    label={"Next chapter · " + book.chapters[chapter + 1].title}
                    run={() => go(chapter + 1, true)}
                  />
                ) : (
                  <>
                    <Text style={s.copy}>
                      {owned
                        ? "End of " + book.title
                        : "End of the free opening. Unlock " +
                          companionFor(book.id).name +
                          " in Garden Market to read on."}
                    </Text>
                    <Action
                      primary
                      label={owned ? "Finish story" : "Finish preview"}
                      run={() => {
                        update(book.id, {
                          chapter,
                          panel: 0,
                          completed: [chapter],
                        });
                        setDirectory(true);
                      }}
                    />
                  </>
                )}
                {chapter > 0 && (
                  <Action
                    label="Previous chapter"
                    run={() => go(chapter - 1)}
                  />
                )}
                <Action label="Save and close" run={close} />
              </View>
            </ComicStrip>
          )
        ) : (
          <ScrollView contentContainerStyle={s.list}>
            <Text style={s.kicker}>BLOOM / COMPANION STORIES</Text>
            <Text accessibilityRole="header" style={s.head}>
              The Blue Thread
            </Text>
            <Text style={s.copy}>20 companions · 90 chapters</Text>
            {latest && (
              <Action
                primary
                label={
                  "Continue · " +
                  companionFor(latest.id).name +
                  " · Ch. " +
                  (progress[latest.id]!.chapter + 1)
                }
                run={() => setActive(latest.id)}
              />
            )}
            <View style={s.grid}>
              {books.map((b, i) => {
                const unlocked = isCompanionUnlocked(save, b.id);
                const who = companionFor(b.id).name;
                const status = !unlocked
                  ? "Free opening"
                  : progress[b.id]?.completed.length === b.chapters.length
                    ? "Finished"
                    : b.chapters.length + " chapters";
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={who + " · " + b.title + " · " + status}
                    onPress={() => setActive(b.id)}
                    key={b.id}
                    style={(p) => [s.cover, { width: coverWidth }, pressed(p)]}
                  >
                    <View style={s.image}>
                      <ComicArt
                        id={b.id}
                        index={0}
                        chapter={0}
                        text={b.chapters[0].panels[0].text}
                      />
                      <Text style={s.issue}>
                        #{String(i + 1).padStart(2, "0")}
                      </Text>
                    </View>
                    <View style={s.coverText}>
                      <Text style={s.name}>{who}</Text>
                      <Text style={s.title}>{b.title}</Text>
                      <Text style={s.status}>{status}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f6efdd" },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    padding: 12,
    width: "100%",
    backgroundColor: ink,
  },
  portrait: {
    backgroundColor: yellow,
    borderRadius: 12,
    transform: [{ rotate: "-5deg" }],
    padding: 4,
  },
  bannerTitle: { fontFamily: "BloomDisplay", fontSize: 19, color: paper },
  bannerText: { fontFamily: t.body, fontSize: 14, color: "#ffdf8c" },
  bar: {
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    backgroundColor: paper,
    borderBottomWidth: 2,
    borderColor: ink,
    gap: 3,
  },
  barTitle: {
    fontSize: 19,
    fontFamily: "BloomDisplay",
    color: ink,
    flex: 1,
    textAlign: "center",
  },
  action: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  primary: { backgroundColor: ink, padding: 13 },
  label: {
    fontFamily: t.body,
    color: ink,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
  },
  list: {
    padding: 17,
    paddingBottom: 40,
    alignSelf: "center",
    width: "100%",
    maxWidth: 620,
    gap: 12,
  },
  kicker: {
    fontFamily: t.body,
    fontWeight: "900",
    fontSize: 12,
    letterSpacing: 1.8,
    color: "#9d4028",
  },
  head: { fontFamily: "BloomDisplay", fontSize: 34, color: ink },
  copy: { fontFamily: t.body, fontSize: 17, color: ink },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 17,
    paddingTop: 7,
  },
  cover: {
    backgroundColor: paper,
    borderColor: ink,
    borderWidth: 2.5,
    borderRadius: 5,
    boxShadow: "3px 4px 0 #182636",
  },
  image: {
    width: "100%",
    aspectRatio: 1.7,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 2,
    borderColor: ink,
    overflow: "hidden",
  },
  issue: {
    position: "absolute",
    left: 0,
    top: 0,
    backgroundColor: ink,
    paddingHorizontal: 6,
    paddingVertical: 3,
    fontFamily: t.body,
    color: paper,
    fontSize: 12,
  },
  coverText: { padding: 10, gap: 4, flex: 1 },
  name: { fontFamily: "BloomDisplay", fontSize: 22, color: ink },
  title: { fontFamily: t.title, color: ink, fontSize: 16, flexGrow: 1 },
  status: {
    fontFamily: t.body,
    color: "#205849",
    fontWeight: "800",
    fontSize: 13,
    paddingTop: 7,
  },
  entry: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: paper,
    borderColor: ink,
    borderWidth: 2,
    padding: 12,
    minHeight: 55,
  },
  number: { fontFamily: "BloomDisplay", fontSize: 20, color: ink },
  memory: { padding: 15, backgroundColor: "#ffe4a1", gap: 10 },
  notice: {
    fontFamily: t.body,
    fontSize: 15,
    textAlign: "center",
    padding: 10,
    color: ink,
    backgroundColor: "#ffe7ad",
  },
});
