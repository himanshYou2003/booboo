import React, { useState } from "react";
import { View, Text } from "react-native";
import { logout } from "../../auth/services/session";
import { Btn, s } from "../../../components/controls";
import { Flower } from "../../../components/art";
import { Heading, Tile, ui } from "../../../components/layout";
import { t } from "../../../components/theme";

import type { ScreenProps } from "../../../hooks/useGame";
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
  return (
    <>
      <Flower seed={save.order.length + 5} layer size={68} />
      <Heading
        label={user ? "My profile" : "Guest player"}
        title={user?.name ?? "Your garden"}
      />
      {user ? (
        <>
          <Text style={ui.small}>{user.email}</Text>
          <Text style={ui.small}>
            {backup.busy ? "Saving…" : backup.status}
          </Text>
        </>
      ) : (
        <View style={s.row}>
          <Btn title="Sign in" active icon="user" action={() => go("signin")} />
          <Btn title="Sign up" action={() => go("signup")} />
        </View>
      )}
      <Tile
        title="Score history"
        icon="history"
        color={t.lilac}
        note="Personal best & completed puzzles"
        action={() => go("history")}
      />
      <Tile
        title="My collection"
        note={save.order.length + " Classic flowers"}
        action={() => go("collection")}
      />
      <Tile
        icon="share"
        title="Game backup"
        note="Sync, export & restore"
        action={() => go("backup")}
      />
      <Tile icon="sound" title="Settings" action={() => go("settings")} />
      {user && (
        <>
          {(!backup.synced || journal.items.length > 0) && (
            <Text style={ui.small}>
              Pending changes may be lost if you sign out before syncing.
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
