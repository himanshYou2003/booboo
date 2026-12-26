import React, { useId, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Icon } from "./art";

export function HorizontalStrip({
  children,
  fadeColor = "#fffdf5",
  gap = 6,
  step = 130,
  prevLabel = "Previous items",
  nextLabel = "More items",
}: {
  children: React.ReactNode;
  fadeColor?: string;
  gap?: number;
  step?: number;
  prevLabel?: string;
  nextLabel?: string;
}) {
  const scrollRef = useRef<ScrollView>(null);
  const [state, setState] = useState({ x: 0, content: 0, width: 0 });
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const canLeft = state.x > 6;
  const canRight =
    state.content > state.width + 6 && state.x < state.content - state.width - 6;

  return (
    <View style={{ width: "100%", position: "relative", overflow: "hidden" }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          setState((prev) => (prev.width === w ? prev : { ...prev, width: w }));
        }}
        onContentSizeChange={(cw) => {
          setState((prev) =>
            prev.content === cw ? prev : { ...prev, content: cw },
          );
        }}
        onScroll={(e) => {
          const x = e.nativeEvent.contentOffset.x;
          setState((prev) =>
            Math.abs(prev.x - x) < 2 ? prev : { ...prev, x },
          );
        }}
        contentContainerStyle={{
          gap,
          paddingLeft: canLeft ? 28 : 0,
          paddingRight: canRight ? 28 : 4,
        }}
      >
        {children}
      </ScrollView>

      {canLeft && (
        <View
          pointerEvents="box-none"
          style={[styles.edge, { left: 0, alignItems: "flex-start" }]}
        >
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 42 40"
              preserveAspectRatio="none"
            >
              <Defs>
                <LinearGradient id={`l${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <Stop offset={0} stopColor={fadeColor} stopOpacity={1} />
                  <Stop offset={0.62} stopColor={fadeColor} stopOpacity={0.92} />
                  <Stop offset={1} stopColor={fadeColor} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect x={0} y={0} width={42} height={40} fill={`url(#l${uid})`} />
            </Svg>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={prevLabel}
            onPress={() =>
              scrollRef.current?.scrollTo({
                x: Math.max(0, state.x - step),
                animated: true,
              })
            }
            style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.72 }]}
          >
            <Icon icon="back" size={11} color="#125542" />
          </Pressable>
        </View>
      )}

      {canRight && (
        <View
          pointerEvents="box-none"
          style={[styles.edge, { right: 0, alignItems: "flex-end" }]}
        >
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 42 40"
              preserveAspectRatio="none"
            >
              <Defs>
                <LinearGradient id={`r${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <Stop offset={0} stopColor={fadeColor} stopOpacity={0} />
                  <Stop offset={0.38} stopColor={fadeColor} stopOpacity={0.92} />
                  <Stop offset={1} stopColor={fadeColor} stopOpacity={1} />
                </LinearGradient>
              </Defs>
              <Rect x={0} y={0} width={42} height={40} fill={`url(#r${uid})`} />
            </Svg>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={nextLabel}
            onPress={() =>
              scrollRef.current?.scrollTo({
                x: Math.min(state.content - state.width, state.x + step),
                animated: true,
              })
            }
            style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.72 }]}
          >
            <Icon icon="next" size={11} color="#125542" />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  edge: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 42,
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  arrow: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#fffdf4",
    borderWidth: 1.3,
    borderColor: "#7c4f2a66",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 0 #5c3a1d33",
  },
});

