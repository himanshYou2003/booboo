import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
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
  const [email, address] = useState(""),
    [password, secret] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [show, reveal] = useState(false);
  const signup = mode === "signup";
  async function submit() {
    if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || password.length < 8)
      return fail("Enter a valid email and at least 8 password characters.");
    wait(true);
    fail("");
    try {
      done(await login(mode, email.trim(), password, save));
    } catch (e) {
      fail(e instanceof Error ? e.message : "Unable to connect. Try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Flower seed={signup ? 56 : 3} size={72} layer />
      <Heading
        label="BLOOM  /  ACCOUNT"
        title={signup ? "Create account" : "Welcome back"}
      />
      <Text style={ui.small}>
        {signup
          ? "Bring your garden with you. New wins will count toward the Top 50 under a public garden name."
          : "Sign in to restore your garden, scores and history. Your guest game stays separate."}
      </Text>
      <View style={{ width: "100%", gap: 7 }}>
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
          style={[ui.line, { justifyContent: "space-between", marginTop: 8 }]}
        >
          <Text style={ui.lead}>Password</Text>
          <Pressable accessibilityRole="button" onPress={() => reveal(!show)}>
            <Text style={ui.small}>{show ? "Hide" : "Show"}</Text>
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
