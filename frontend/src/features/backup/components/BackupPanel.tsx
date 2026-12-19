import React, { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Btn, s } from "../../../components/controls";
import type { useBackup } from "../hooks/useBackup";
export function BackupPanel({
  backup: b,
  account,
}: {
  account?: boolean;
  backup: ReturnType<typeof useBackup>;
}) {
  const [visible, show] = useState(false),
    [token, enter] = useState("");
  return (
    <>
      <Text style={s.heading}>Game backup</Text>
      <Text accessibilityLiveRegion="polite" style={s.text}>
        {b.busy ? "Checking backup…" : b.status}
      </Text>
      {b.candidate ? (
        <>
          <Text style={s.text}>
            Replace this device’s progress with {b.candidate.save.order.length}{" "}
            Classic plants from{" "}
            {new Date(b.candidate.updatedAt).toLocaleString()}? Unsynced changes
            will be lost.
          </Text>
          <View style={s.row}>
            <Btn
              title="Replace local save"
              active
              disabled={b.busy}
              action={() => {
                void b.restore();
                enter("");
                show(false);
              }}
            />
            <Btn title="Cancel" disabled={b.busy} action={b.cancel} />
          </View>
        </>
      ) : b.link ? (
        <>
          <View style={s.row}>
            {!account && (
              <Btn
                title={visible ? "Hide key" : "Show backup key"}
                action={() => show(!visible)}
              />
            )}
            <Btn
              title="Review backup"
              disabled={b.busy}
              action={() => void b.inspect(b.link!.token)}
            />
            <Btn title="Retry" disabled={b.busy} action={b.resend} />
            {!account && (
              <Btn
                title="Disconnect"
                disabled={b.busy}
                action={() => {
                  show(false);
                  void b.disconnect();
                }}
              />
            )}
          </View>
          {visible && (
            <>
              <Text style={s.text}>
                Keep this private. Anyone with the key can access or replace
                your progress.
              </Text>
              <Text selectable style={[s.text, { fontSize: 14 }]}>
                {b.link.token}
              </Text>
            </>
          )}
        </>
      ) : account ? (
        <Text style={s.text}>Reopen your account to connect.</Text>
      ) : (
        <>
          <Text style={s.text}>
            Enable automatic backup to your BLOOM server. Save your private key
            to restore on another device.
          </Text>
          <Btn
            title="Enable backup"
            disabled={b.busy}
            active
            action={() => void b.enable()}
          />
          <TextInput
            style={{
              padding: 12,
              borderWidth: 1,
              borderRadius: 12,
              borderColor: "#70987a",
              width: "100%",
            }}
            secureTextEntry
            placeholder="Existing backup key"
            placeholderTextColor="#527562"
            accessibilityLabel="Backup key"
            value={token}
            onChangeText={enter}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Btn
            title="Review backup"
            disabled={b.busy || !/^[A-Za-z0-9_-]{43}$/.test(token.trim())}
            action={() => void b.inspect(token.trim())}
          />
        </>
      )}
    </>
  );
}
