import { normalizePlayerName } from "../../../content/playerName";
import React, { useState } from "react";
import {
  Modal,
  ActivityIndicator,
  View,
  Text,
  TextInput,
  Pressable,
} from "react-native";
import { Heading, ui, Go } from "../../../components/layout";
import { Btn, s } from "../../../components/controls";
import { t } from "../../../components/theme";
import { Flower } from "../../../components/art";
import { Save } from "../../../progress/game";
import { login, Account } from "../services/session";

export function Auth({
  mode,
  go,
  save,
  done,
}: {
  mode: "signin" | "signup";
  go: Go;
  save: Save;
  done: (u: Account) => void;
}) {
  const [firstName, setFirstName] = useState("");
  const [email, address] = useState(""),
    [password, secret] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [show, reveal] = useState(false);
  const signup = mode === "signup";
  async function submit() {
    if (busy) return;
    const chosen = signup ? normalizePlayerName(firstName) : undefined;
    if (signup && !chosen)
      return fail(
        "Enter a name or nickname of up to 20 characters using letters, spaces, hyphens or apostrophes.",
      );
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || password.length < 8)
      return fail("Enter a valid email and at least 8 password characters.");
    wait(true);
    fail("");
    try {
      done(await login(mode, email.trim(), password, save, chosen));
    } catch (e) {
      fail(e instanceof Error ? e.message : "Unable to connect. Try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {busy && (
        <Modal visible transparent onRequestClose={() => {}}>
          <View
            style={{
              flex: 1,
              backgroundColor: "#103c3266",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                padding: 24,
                gap: 12,
                borderRadius: 20,
                backgroundColor: t.paper,
              }}
            >
              <ActivityIndicator color={t.ink} />
              <Text style={s.text}>Connecting your garden…</Text>
            </View>
          </View>
        </Modal>
      )}
      <Flower seed={signup ? 56 : 3} size={72} layer />
      <Heading
        label="BLOOM  /  ACCOUNT"
        title={signup ? "Create account" : "Welcome back"}
      />
      <Text style={ui.small}>
        {signup
          ? "Your guest progress moves to your new account. Your companion uses this name privately. A garden name appears in the Top 50."
          : "Your guest progress will be combined with this account’s garden. Signing out starts a fresh guest game."}
      </Text>
      <View
        style={{
          width: "100%",
          backgroundColor: "#fffdf5",
          borderRadius: 22,
          borderWidth: 1.6,
          borderColor: "#7c4f2a42",
          padding: 16,
          gap: 8,
          boxShadow: "0 4px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
        }}
      >
        {signup && (
          <>
            <Text style={ui.lead}>What should your companion call you?</Text>
            <TextInput
              accessibilityLabel="Your name"
              style={ui.input}
              placeholder="First name or nickname"
              placeholderTextColor={t.muted}
              autoComplete="given-name"
              autoCapitalize="words"
              autoCorrect={false}
              value={firstName}
              onChangeText={setFirstName}
              editable={!busy}
            />
          </>
        )}
        <Text style={ui.lead}>Email</Text>
        <TextInput
          accessibilityLabel="Email"
          style={ui.input}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
          autoComplete="email"
          placeholder="you@example.com"
          placeholderTextColor={t.muted}
          value={email}
          onChangeText={address}
        />
        <View
          style={[ui.line, { justifyContent: "space-between", marginTop: 6 }]}
        >
          <Text style={ui.lead}>Password</Text>
          <Pressable accessibilityRole="button" onPress={() => reveal(!show)}>
            <Text style={[ui.small, { color: "#125542", fontWeight: "700" }]}>
              {show ? "Hide" : "Show"}
            </Text>
          </Pressable>
        </View>
        <TextInput
          accessibilityLabel="Password"
          style={ui.input}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={signup ? "new-password" : "current-password"}
          placeholder="At least 8 characters"
          placeholderTextColor={t.muted}
          maxLength={128}
          secureTextEntry={!show}
          value={password}
          onChangeText={secret}
          onSubmitEditing={submit}
        />
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={[s.text, { color: "#9c3635" }]}>
          {error}
        </Text>
      )}
      <Btn
        title={busy ? "Connecting…" : signup ? "Sign up" : "Sign in"}
        disabled={busy}
        active
        style={ui.full}
        action={submit}
      />
      <Btn
        title={signup ? "Already registered? Sign in" : "New to BLOOM? Sign up"}
        action={() => go(signup ? "signin" : "signup")}
      />
    </>
  );
}
