import React, { useCallback, useState, useMemo, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  BackHandler,
  ScrollView,
  Pressable,
  useWindowDimensions,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { campaign, Puzzle } from "../../../content/catalog";
import { Save } from "../../../progress/game";
import { Flower, Icon } from "../../../components/art";
import { Btn, s } from "../../../components/controls";
import { ui, Heading } from "../../../components/layout";
import { t } from "../../../components/theme";
import { MapCompanion } from "../components/MapCompanion";
import { Terrain } from "../components/Terrain";
import {
  levelKey,
  lastLevel,
  openLevel,
  playerLevel,
  progress,
  region,
  sectionOf,
  sectionStart,
  perSection,
} from "../utils/trail";

type Props = {
  save: Save;
  start: (p: Puzzle) => void;
  reduced: boolean;
  directory: boolean;
  toggle: (open: boolean) => void;
};

function Directory({
  section,
  save,
  jump,
  reduced,
  close,
}: {
  section: number;
  save: Save;
  reduced: boolean;
  jump: (n: number) => void;
  close: () => void;
}) {
  const [input, enter] = useState("");
  const valid = /^[1-9]\d*$/.test(input) && Number(input) <= lastLevel;
  function submit() {
    if (valid) jump(Number(input));
  }
  const chapters = Math.ceil(campaign.length / perSection);
  const pageSize = 10;
  const [page, turn] = useState(() =>
    Math.floor(Math.min(section, chapters - 1) / pageSize),
  );
  const start = page * pageSize;
  const count = Math.min(pageSize, chapters - start);
  React.useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [close]);
  return (
    <View
      style={[StyleSheet.absoluteFill, { zIndex: 10 }]}
      accessibilityViewIsModal
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: t.paper,
          padding: 16,
        }}
      >
        <View
          style={{
            maxHeight: 755,
            width: "100%",
            maxWidth: 445,
            flexShrink: 1,
          }}
        >
          <View
            style={[
              ui.line,
              { paddingHorizontal: 8, marginBottom: 14, gap: 6 },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Heading
                title="Level map"
                label={campaign.length + " Classic · Endless"}
              />
            </View>
            {save.pip && <MapCompanion caption save={save} reduced={reduced} />}
            <Btn access="Close map index" icon="close" action={close} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={s.panel}
          >
            <View style={ui.line}>
              <TextInput
                accessibilityLabel="Level number"
                value={input}
                onChangeText={enter}
                placeholder="Level number"
                keyboardType="number-pad"
                returnKeyType="go"
                maxLength={10}
                onSubmitEditing={submit}
                style={[ui.input, { flex: 1 }]}
                placeholderTextColor={t.muted}
              />
              <Btn title="Go" disabled={!valid} active action={submit} />
            </View>
            <View style={s.row}>
              <Btn title="My level" action={() => jump(playerLevel(save))} />
              <Btn
                title="Endless"
                icon="star"
                action={() => jump(campaign.length + 1)}
              />
            </View>
            <View style={{ width: "100%", gap: 7 }}>
              {chapters > pageSize && (
                <View style={s.row}>
                  <Btn
                    icon="back"
                    access="Previous meadows"
                    disabled={!page}
                    action={() => turn(page - 1)}
                  />
                  <Text style={s.text}>
                    Meadows {start + 1}–{start + count}
                  </Text>
                  <Btn
                    icon="next"
                    access="Next meadows"
                    disabled={start + count >= chapters}
                    action={() => turn(page + 1)}
                  />
                </View>
              )}
              {Array.from({ length: count }, (_, index) => {
                const chapter = start + index;
                const first = sectionStart(chapter);
                return (
                  <Pressable
                    key={chapter}
                    accessibilityRole="button"
                    onPress={() => jump(first)}
                    style={[
                      ui.line,
                      {
                        paddingVertical: 10,
                        borderBottomWidth: 1,
                        borderBottomColor: t.border,
                      },
                    ]}
                  >
                    <Flower seed={chapter % 8} size={38} />
                    <View style={{ flex: 1 }}>
                      <Text style={ui.lead}>{region(chapter)}</Text>
                      <Text style={[ui.small, { textAlign: "left" }]}>
                        Levels {first}–
                        {Math.min(campaign.length, first + perSection - 1)}
                      </Text>
                    </View>
                    <Text style={s.text}>
                      {progress(save, chapter)}/
                      {Math.min(perSection, campaign.length - first + 1)}
                    </Text>
                    <Icon icon="next" size={16} />
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// Keep the scroll surface well below browser and native coordinate limits.
// Recenter the window at its edges without changing the visible position.
const span = 80;
function windowFor(section: number) {
  return Math.max(
    0,
    Math.min(sectionOf(lastLevel) + 1 - span, section - span / 2),
  );
}
const Trail = React.memo(function Trail({
  save,
  focus,
  onPlay,
  reduced,
  width,
  viewport,
  sectionChanged,
  current,
  showCompanion,
  setNearby,
}: {
  save: Save;
  focus: number;
  onPlay: (n: number) => void;
  reduced: boolean;
  width: number;
  viewport: number;
  current: number;
  showCompanion: boolean;
  setNearby: (visible: boolean) => void;
  sectionChanged: (n: number) => void;
}) {
  const step = Math.round(Math.min(100, Math.max(68, width * 0.183)));
  const height = step * perSection + 98;
  const target = sectionOf(focus);
  const lift = Math.max(
    0,
    (((focus - 1) % perSection) + 0.88) * step - viewport * 0.39,
  );
  const [base, setBase] = useState(windowFor(target));
  const offset = useRef(
    Math.min(span * height - viewport, (target - base) * height + lift),
  );
  const list = useRef<FlatList<number>>(null);
  const pending = useRef(true);
  const data = useMemo(
    () => Array.from({ length: span }, (_, i) => base + i),
    [base],
  );
  // Inverted list offsets measure from the bottom of the visible trail.
  const playerY =
    (sectionOf(current) - base) * height +
    (((current - 1) % perSection) + 0.88) * step;
  // Scroll events are frequent. Only notify the header when the displayed
  // section or the companion's position actually changes.
  const lastNearby = useRef<boolean | undefined>(undefined);
  const lastSection = useRef(target);
  const updateProximity = useCallback(
    (y: number) => {
      const bottom = playerY - y;
      // Leave room for the floating return button when browsing another level.
      const center = Math.min(
        sectionOf(lastLevel),
        base + Math.floor((y + viewport * 0.42) / height),
      );
      const browsing = focus !== current || center !== sectionOf(current);
      const nearby = bottom >= (browsing ? 96 : 28) && bottom <= viewport - 28;
      if (lastNearby.current !== nearby) {
        lastNearby.current = nearby;
        setNearby(nearby);
      }
      if (lastSection.current !== center) {
        lastSection.current = center;
        sectionChanged(center);
      }
      return center;
    },
    [
      playerY,
      viewport,
      setNearby,
      sectionChanged,
      focus,
      current,
      base,
      height,
    ],
  );
  React.useLayoutEffect(() => {
    updateProximity(offset.current);
  }, [updateProximity]);
  const scroll = (y: number) => {
    if (pending.current || y < 0) return;
    offset.current = y;
    const center = updateProximity(y);
    const newBase = windowFor(center);
    if ((center < base + 3 || center >= base + span - 3) && newBase !== base) {
      pending.current = true;
      offset.current = y + (base - newBase) * height;
      setBase(newBase);
    }
  };
  return (
    <FlatList
      ref={list}
      key={base}
      inverted
      data={data}
      style={{ width, flex: 1 }}
      testID="level-trail"
      showsVerticalScrollIndicator={false}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={5}
      initialScrollIndex={Math.max(0, Math.floor(offset.current / height))}
      getItemLayout={(_, index) => ({
        index,
        length: height,
        offset: height * index,
      })}
      onContentSizeChange={(_, size) => {
        if (!pending.current || size < offset.current + viewport) return;
        list.current?.scrollToOffset({
          offset: offset.current,
          animated: false,
        });
        requestAnimationFrame(() => {
          pending.current = false;
        });
      }}
      onScroll={(e) => scroll(e.nativeEvent.contentOffset.y)}
      scrollEventThrottle={32}
      keyExtractor={(i) => String(i)}
      renderItem={({ item }) => (
        <Terrain
          section={item}
          companionLevel={
            showCompanion && sectionOf(current) === item ? current : undefined
          }
          {...{ width, step, height, save, focus, current, reduced, onPlay }}
        />
      )}
    />
  );
});

const hudButton = {
  width: 44,
  height: 44,
  paddingHorizontal: 0,
  backgroundColor: t.sage,
};

export function LevelMap({ save, start, reduced, directory, toggle }: Props) {
  const { width: screenWidth } = useWindowDimensions(),
    width = Math.min(520, screenWidth);
  const current = useMemo(() => playerLevel(save), [save.records]);
  const [focus, mark] = useState(current);
  const [section, track] = useState(sectionOf(current));
  const [viewport, measure] = useState(0);
  const [nearby, setNearby] = useState(false);
  const [version, reset] = useState(0);
  const [locked, setLocked] = useState<number | null>(null);
  function jump(n: number) {
    setLocked(null);
    toggle(false);
    mark(n);
    track(sectionOf(n));
    reset((v) => v + 1);
  }
  const onPlay = useCallback(
    (n: number) => {
      if (n > current && !save.records[levelKey(n)]) {
        setLocked(n);
        return;
      }
      setLocked(null);
      start(openLevel(n));
    },
    [current, save.records, start],
  );
  const first = sectionStart(section);
  return (
    <SafeAreaView
      edges={["left", "right"]}
      style={{ flex: 1, backgroundColor: t.paper, alignItems: "center" }}
    >
      <View
        style={{
          width,
          flex: 1,
          backgroundColor: "#bee88c",
          overflow: "hidden",
        }}
      >
        <View
          style={[
            ui.line,
            {
              backgroundColor: t.paper,
              paddingHorizontal: 13,
              paddingVertical: 7,
              borderBottomWidth: 1,
              borderBottomColor: t.border,
              gap: 6,
            },
          ]}
        >
          <View
            // Reserve the companion and caption height even when Pip is on the trail.
            style={{
              flex: 1,
              gap: 3,
              minHeight: save.pip ? 61 : 52,
              justifyContent: "center",
            }}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                s.heading,
                { fontSize: Math.min(width * 0.061, 25), color: t.deep },
              ]}
            >
              {region(section)}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[ui.over, { color: t.muted, letterSpacing: 1 }]}
            >
              {first > campaign.length ? "Endless" : "Classic"} · {first}–
              {Math.min(first + perSection - 1, lastLevel)}
            </Text>
            <View
              style={{
                flexDirection: "row",
                gap: 4,
                alignSelf: "center",
                marginTop: 4,
              }}
              accessible
              accessibilityLabel={
                progress(save, section) + " completed in this meadow"
              }
            >
              {Array.from(
                { length: Math.min(perSection, lastLevel - first + 1) },
                (_, i) => (
                  <View
                    key={i}
                    style={{
                      width: Math.min(12, Math.max(1, (width - 194) / 10)),
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: save.records[levelKey(first + i)]
                        ? t.forest
                        : "#cee1c7",
                    }}
                  />
                ),
              )}
            </View>
          </View>
          {save.pip && !directory && !nearby && (
            <MapCompanion caption save={save} reduced={reduced} />
          )}
          <Btn
            icon="grid"
            access="Jump to level"
            style={hudButton}
            action={() => toggle(true)}
          />
        </View>
        <View
          style={{ flex: 1 }}
          onLayout={(e) => measure(Math.round(e.nativeEvent.layout.height))}
        >
          {viewport > 0 && (
            <Trail
              key={[version, width].join("-")}
              {...{ width, viewport, save, reduced, focus, onPlay }}
              current={current}
              showCompanion={save.pip && !directory && nearby}
              setNearby={setNearby}
              sectionChanged={track}
            />
          )}

          {locked !== null ? (
            <View
              style={[
                ui.line,
                {
                  position: "absolute",
                  top: 8,
                  left: 8,
                  right: 8,
                  padding: 8,
                  gap: 6,
                  borderRadius: 24,
                  backgroundColor: t.paper,
                  borderColor: t.forest,
                  borderWidth: 1.5,
                },
              ]}
            >
              <Text
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                style={[s.text, { flex: 1 }]}
              >
                Level {locked} is locked. Finish level {current} first.
              </Text>
              <Btn
                title={"Go to " + current}
                active
                style={{ maxWidth: "43%" }}
                action={() => jump(current)}
              />
              <Btn
                icon="close"
                access="Dismiss lock message"
                style={hudButton}
                action={() => setLocked(null)}
              />
            </View>
          ) : !nearby || section !== sectionOf(current) || focus !== current ? (
            <Btn
              title={"My level · " + current}
              icon="play"
              active
              style={{
                position: "absolute",
                right: 12,
                bottom: 14,
              }}
              action={() => jump(current)}
            />
          ) : null}
        </View>
      </View>
      {directory && (
        <Directory
          section={section}
          reduced={reduced}
          save={save}
          jump={jump}
          close={() => toggle(false)}
        />
      )}
    </SafeAreaView>
  );
}
