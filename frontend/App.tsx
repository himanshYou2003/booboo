import React, { useState, useEffect } from "react";
import { View, Text, Button } from "react-native";
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Account, session } from "./src/features/auth/services/session";

import { GameNavigator } from "./src/navigation/GameNavigator";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const root = { flex: 1, backgroundColor: "#e7f6d3" };

export default function App() {
  const [fonts, fontError] = useFonts({
    BloomDisplay: require("@expo-google-fonts/fraunces/900Black/Fraunces_900Black.ttf"),
    Fraunces: require("@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf"),
    Nunito: require("@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf"),
  });
  const [user, setUser] = useState<Account | null>();
  const [failed, fail] = useState(false);
  const [retry, attempt] = useState(0);
  useEffect(() => {
    session()
      .then(setUser)
      .catch(() => fail(true));
  }, [retry]);
  if (failed)
    return (
      <View
        style={[
          root,
          { justifyContent: "center", alignItems: "center", gap: 16 },
        ]}
      >
        <Text>Unable to open your saved garden.</Text>
        <Button
          title="Try again"
          onPress={() => {
            fail(false);
            attempt((n) => n + 1);
          }}
        />
      </View>
    );
  if ((!fonts && !fontError) || user === undefined)
    return <View style={root} />;
  return (
    <GestureHandlerRootView style={root}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <Player key={user?.name ?? "guest"} {...{ user, setUser }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Player(props: React.ComponentProps<typeof GameNavigator>) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, staleTime: 15000 } },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <GameNavigator {...props} />
    </QueryClientProvider>
  );
}
