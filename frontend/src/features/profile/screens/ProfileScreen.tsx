import React, { useState } from "react";
import {
  Alert,
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Playtest } from "../Playtest";
import { logout } from "../../auth/services/session";
import { Btn, s } from "../../../components/controls";
import Svg, { Path, Circle } from "react-native-svg";
import { Flower, Icon } from "../../../components/art";
import { ui } from "../../../components/layout";
import { t } from "../../../components/theme";

import type { ScreenProps } from "../../../hooks/useGame";
const links = [
  ["history", "Score history"],
  ["discoveries", "Achievements"],
  ["collection", "My collection"],
  ["settings", "Settings"],
] as const;

function MenuIcon({ route }: { route: (typeof links)[number][0] }) {
  if (route === "collection") return <Flower seed={4} size={29} />;
  return (
    <Svg
      width={26}
      height={26}
      viewBox="0 0 24 24"
      stroke={t.ink}
      strokeWidth={1.7}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      {route === "history" ? (
        <>
          <Path fill="#ffd660" d="M6 3H18V9A6 6 0 0 1 6 9Z" />
          <Path d="M6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17" />
        </>
      ) : (
        <>
          <Path d="M3 7H21M3 17H21" />
          <Circle cx={8} cy={7} r={3} fill="#b5eb88" />
          <Circle cx={16} cy={17} r={3} fill="#b5eb88" />
        </>
      )}
    </Svg>
  );
}

export function ProfileScreen({
  save,
  user,
  backup,
  go,
  journal,
  setUser,
}: Pick<
  ScreenProps,
  "save" | "user" | "backup" | "go" | "journal" | "setUser"
>) {
  const [leaving, signingOut] = useState(false);
  const compact = useWindowDimensions().height < 720;
  const records = Object.values(save.records);
  const latest = records.at(-1)?.flowers[0]?.seed;
  return (
    <>
      <View style={styles.identity}>
        <View style={styles.bouquet} pointerEvents="none">
          <Flower seed={3} size={compact ? 34 : 44} />
          <View style={{ marginHorizontal: -6, zIndex: 1, marginBottom: 9 }}>
            <Flower seed={latest ?? 4} layer size={compact ? 62 : 82} />
          </View>
          <Flower seed={2} size={compact ? 34 : 44} />
        </View>
        <Text accessibilityRole="header" style={[s.heading, styles.name]}>
          {user?.name ?? "Guest player"}
        </Text>
      </View>
      {user ? (
        <View style={{ gap: 4 }}>
          <Text style={ui.small}>{user.email}</Text>
          <Text style={ui.small}>
            {backup.busy ? "Saving…" : backup.status}
          </Text>
        </View>
      ) : (
        <>
          <Text style={ui.small}>
            Guest progress is saved on this device. Sign in to add it to your
            account.
          </Text>
          <View style={[s.row, { gap: 12 }]}>
            <Btn
              title="Sign in"
              active
              style={styles.auth}
              action={() => go("signin")}
            />
            <Btn
              title="Sign up"
              style={{ ...styles.auth, backgroundColor: t.paper }}
              action={() => go("signup")}
            />
          </View>
        </>
      )}
      <View style={[styles.menu, { marginTop: compact ? 4 : 8 }]}>
        {links.map(([route, title]) => (
          <Pressable
            key={route}
            accessibilityRole="button"
            accessibilityLabel={
              route === "collection"
                ? `${title}, ${records.length} ${records.length === 1 ? "puzzle" : "puzzles"}`
                : title
            }
            onPress={() => go(route)}
            style={({ pressed }) => [
              styles.link,
              {
                minHeight: compact ? 54 : 60,
                transform: [{ translateY: pressed ? 2 : 0 }],
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={styles.glyph}>
              <MenuIcon route={route} />
            </View>
            <Text style={[s.text, styles.linkTitle]}>{title}</Text>
            {route === "collection" && (
              <View style={styles.countPill}>
                <Text style={styles.countText}>
                  {records.length.toLocaleString("en-US")}
                </Text>
              </View>
            )}
            <View style={styles.chev}>
              <Icon icon="next" size={13} color="#5c4020" />
            </View>
          </Pressable>
        ))}
      </View>
      <Playtest />
      {user && (
        <>
          {(!backup.synced || journal.items.length > 0) && (
            <Text style={ui.small}>
              Pending changes stay on this device and sync when you sign back
              in.
            </Text>
          )}
          <Btn
            title={leaving ? "Signing out…" : "Sign out"}
            disabled={leaving || backup.busy}
            action={async () => {
              signingOut(true);
              try {
                await logout(user);
                setUser(null);
              } catch {
                Alert.alert(
                  "Sign out incomplete",
                  "Reopen BLOOM to check your account.",
                );
              } finally {
                signingOut(false);
              }
            }}
          />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  identity: {
    alignItems: "center",
    gap: 6,
    width: "100%",
    backgroundColor: "#fffdf5",
    borderRadius: 24,
    borderWidth: 1.8,
    borderColor: "#7c4f2a44",
    paddingVertical: 14,
    paddingHorizontal: 16,
    boxShadow: "0 4px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
  },
  bouquet: { flexDirection: "row", alignItems: "flex-end" },
  name: { fontFamily: "BloomDisplay", fontSize: 28 },
  auth: { minWidth: 112, minHeight: 46 },
  menu: { width: "100%", maxWidth: 360, gap: 9 },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fffdf5",
    borderRadius: 20,
    borderWidth: 1.6,
    borderColor: "#7c4f2a42",
    boxShadow:
      "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff, inset 0 -3px 0 #f4e3b866",
  },
  glyph: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#eef6e8",
    borderWidth: 1.2,
    borderColor: "#25573626",
    alignItems: "center",
    justifyContent: "center",
  },
  linkTitle: { flex: 1, textAlign: "left", fontSize: 16.5 },
  countPill: {
    backgroundColor: "#e4f4e6",
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  countText: {
    fontFamily: t.body,
    fontSize: 12,
    fontWeight: "700",
    color: "#125542",
  },
  chev: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#f3ebd2",
    alignItems: "center",
    justifyContent: "center",
  },
});
