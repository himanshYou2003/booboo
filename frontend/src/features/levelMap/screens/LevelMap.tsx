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
  back: () => void;
};

function Directory({
  save,
  jump,
  close,
}: {
  save: Save;
  jump: (n: number) => void;
  close: () => void;
}) {
  const [input, enter] = useState("");
  const valid = /^[1-9]\d*$/.test(input) && Number(input) <= lastLevel;
  function submit() {
    if (valid) jump(Number(input));
  }
  const chapters = Math.ceil(campaign.length / perSection);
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
          backgroundColor: "#052921a8",
          padding: 16,
        }}
      >
        <View
          style={[
            s.panel,
            { height: "94%", maxHeight: 755, width: "100%", maxWidth: 445 },
          ]}
        >
          <View style={[ui.line, { justifyContent: "space-between" }]}>
            <Heading
              title="Level map"
              label={campaign.length + " Classic · Endless"}
            />
            <Btn access="Close map index" icon="close" action={close} />
          </View>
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
          <ScrollView
            style={{ width: "100%" }}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 7 }}
          >
            {Array.from({ length: chapters }, (_, chapter) => {
              const first = sectionStart(chapter);
              return (
                <Pressable
                  key={chapter}
                  accessibilityRole="button"
                  onPress={() => jump(first)}
                  style={ui.tile}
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
function Trail({
  save,
  focus,
  onPlay,
  reduced,
  width,
  viewport,
  sectionChanged,
}: {
  save: Save;
  focus: number;
  onPlay: (n: number) => void;
  reduced: boolean;
  width: number;
  viewport: number;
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
  const scroll = (y: number) => {
    if (pending.current || y < 0) return;
    const center = Math.min(
      sectionOf(lastLevel),
      base + Math.floor((y + viewport * 0.42) / height),
    );
    sectionChanged(center);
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
          {...{ width, step, height, save, focus, reduced, onPlay }}
        />
      )}
    />
  );
}

export function LevelMap({ save, start, back, reduced }: Props) {
  const { width: screenWidth } = useWindowDimensions(),
    width = Math.min(520, screenWidth);
  const current = playerLevel(save);
  const [focus, mark] = useState(current);
  const [section, track] = useState(sectionOf(current));
  const [viewport, measure] = useState(0);
  const [version, reset] = useState(0);
  const [directory, toggle] = useState(false);
  function jump(n: number) {
    toggle(false);
    mark(n);
    track(sectionOf(n));
    reset((v) => v + 1);
  }
  const onPlay = useCallback((n: number) => start(openLevel(n)), [start]);
  const first = sectionStart(section);
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#0c352b55", alignItems: "center" }}
    >
      <View
        style={{
          width,
          flex: 1,
          backgroundColor: "#aaca48",
          overflow: "hidden",
          boxShadow: t.shadow,
        }}
      >
        <View
          style={[
            ui.line,
            {
              backgroundColor: t.deep,
              paddingHorizontal: 13,
              paddingVertical: 13,
              borderBottomWidth: 3,
              borderBottomColor: t.gold,
              gap: 6,
            },
          ]}
        >
          <Btn icon="back" access="Back" action={back} style={s.circle} />
          <View style={{ flex: 1, gap: 3 }}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                s.heading,
                { fontSize: Math.min(width * 0.061, 25), color: t.paper },
              ]}
            >
              {region(section)}
            </Text>
            <Text style={[ui.over, { color: t.gold, letterSpacing: 1.3 }]}>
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
                      width: 12,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: save.records[levelKey(first + i)]
                        ? t.gold
                        : "#528070",
                    }}
                  />
                ),
              )}
            </View>
          </View>
          <Btn
            icon="grid"
            access="Jump to level"
            style={s.circle}
            action={() => toggle(true)}
          />
        </View>
        <View
          style={{ flex: 1 }}
          onLayout={(e) => measure(Math.round(e.nativeEvent.layout.height))}
        >
          {viewport > 0 && (
            <Trail
              key={[version, width, viewport].join("-")}
              {...{ width, viewport, save, reduced, focus, onPlay }}
              sectionChanged={track}
            />
          )}

          {section !== sectionOf(current) || focus !== current ? (
            <Btn
              title={"My level · " + current}
              icon="play"
              active
              style={{
                position: "absolute",
                right: 12,
                bottom: 14,
                boxShadow: t.shadow,
              }}
              action={() => jump(current)}
            />
          ) : null}
        </View>
      </View>
      {directory && (
        <Directory save={save} jump={jump} close={() => toggle(false)} />
      )}
    </SafeAreaView>
  );
}
