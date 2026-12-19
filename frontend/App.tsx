import React, { useState, useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Account, session } from "./src/features/auth/services/session";

import { GameNavigator } from "./src/navigation/GameNavigator";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
export default function App() {
  const [fonts, fontError] = useFonts({
    BloomDisplay: require("@expo-google-fonts/fraunces/900Black/Fraunces_900Black.ttf"),
    Fraunces: require("@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf"),
    Nunito: require("@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf"),
  });
  const [user, setUser] = useState<Account | null>();
  useEffect(() => {
    session()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);
  if ((!fonts && !fontError) || user === undefined) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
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
