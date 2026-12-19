import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  StatusBar,
  useWindowDimensions,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PuzzleScreen } from "../features/gameplay/screens/PuzzleScreen";
import { Garden } from "../features/garden/screens/Garden";
import { LevelMap } from "../features/levelMap/screens/LevelMap";
import { Home } from "../features/home/screens/HomeScreen";
import { Selection } from "../features/collection/screens/Collection";
import { Btn, s } from "../components/controls";
import { Screen, Dock, ui } from "../components/layout";
import { t } from "../components/theme";
import { Puzzle } from "../content/catalog";
import { fromKey } from "../progress/files";
import {
  NavigationContainer,
  useNavigationContainerRef,
  useIsFocused,
  CommonActions,
} from "@react-navigation/native";
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { screens, Routes } from "./routes";
import { useGame, GameState, PlayerProps } from "../hooks/useGame";
import { panels } from "./panels";
const Stack = createNativeStackNavigator<Routes>();
const Context = React.createContext<GameState | null>(null);

export function GameNavigator(props: PlayerProps) {
  const state = useGame(props);
  const nav = useNavigationContainerRef<Routes>();
  const { ready, set } = state;
  useEffect(() => {
    if (!ready) return;
    function handle(url: string | null) {
      try {
        if (!url) return;
        const key = new URL(url).searchParams.get("puzzle");
        if (key && /^(classic|daily|trail)\//.test(key)) {
          if (!nav.isReady()) return;
          const current = fromKey(key);
          set((prev) => ({ ...prev, current }));
          nav.resetRoot({
            index: 1,
            routes: [{ name: "home" }, { name: "game" }],
          });
        }
      } catch {}
    }
    if (Platform.OS === "web") handle(window.location.href);
    else Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener("url", (e) => handle(e.url));
    return () => sub.remove();
  }, [ready, nav, set]);
  if (!state.ready)
    return state.error ? (
      <Text>Local game unavailable. Save left untouched.</Text>
    ) : null;
  return (
    <Context.Provider value={state}>
      <NavigationContainer ref={nav}>
        <Stack.Navigator
          initialRouteName="home"
          screenOptions={{ headerShown: false, animation: "none" }}
        >
          {screens.map((name) => (
            <Stack.Screen key={name} name={name} component={Scene} />
          ))}
        </Stack.Navigator>
      </NavigationContainer>
    </Context.Provider>
  );
}
type RouteProps = NativeStackScreenProps<Routes, Screen>;
function Scene(props: RouteProps) {
  const focused = useIsFocused();
  return focused ? <ActiveScreen {...props} /> : null;
}
function ActiveScreen({ navigation, route }: RouteProps) {
  const state = React.useContext(Context)!;
  const { save, set, error, user, show, journal, reduced } = state;
  const { width, height } = useWindowDimensions();
  const screen = route.name;
  function go(q: Screen) {
    if (q === screen) return;
    if (q === "home" || q === "game" || q === "win") {
      const names: Screen[] =
        q === "home"
          ? ["home"]
          : q === "game"
            ? ["home", "game"]
            : ["home", "game", "win"];
      navigation.reset({
        index: names.length - 1,
        routes: names.map((name) => ({ name })),
      });
    } else navigation.dispatch(CommonActions.navigate(q, undefined, { pop: true }));
  }
  const back = () =>
    navigation.canGoBack() ? navigation.goBack() : go("home");
  function start(q: Puzzle) {
    set((prev) =>
      prev.current.key === q.key ? prev : { ...prev, current: q },
    );
    go("game");
  }
  function details(value: Selection) {
    show(value);
    go("details");
  }

  const garden = screen === "garden" || screen === "treasures";
  const game = screen === "game",
    home = screen === "home";
  const w = Math.min(width - 2 * t.spacing.gutter, t.spacing.panel);
  const gap = height < 740 ? t.spacing.compact : t.spacing.regular;
  const Panel =
    screen === "classic" || home || game || garden ? null : panels[screen];
  const hideDock = ["signup", "signin", "postcard", "win"].includes(screen);
  return (
    <ImageBackground
      source={require("../../assets/images/lake.png")}
      style={{ flex: 1, backgroundColor: "#bad9ca" }}
    >
      <StatusBar barStyle="dark-content" />
      {screen === "classic" ? (
        <LevelMap {...{ save, start, back, reduced }} />
      ) : (
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor:
              garden && save.night
                ? "#101943ad"
                : home
                  ? "#16413518"
                  : "#163a2c28",
          }}
        >
          <ScrollView
            key={screen}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: gap,
              gap,
            }}
            bounces={false}
          >
            {error && <Text style={s.text}>Progress could not be saved.</Text>}
            {!game && !home && (
              <View
                style={[ui.line, { width: w, justifyContent: "space-between" }]}
              >
                <Btn
                  icon="back"
                  title={screen === "win" ? "Back to puzzle" : "Back"}
                  style={{ backgroundColor: t.paper }}
                  action={back}
                />
                <Btn
                  title="BLOOM"
                  style={{ backgroundColor: t.paper }}
                  action={() => go("home")}
                />
                <Btn
                  icon="help"
                  access="Field notes"
                  style={s.circle}
                  action={() => go("help")}
                />
              </View>
            )}
            {home ? (
              <Home {...{ save, start, go }} user={user?.name} width={w} />
            ) : game ? (
              <PuzzleScreen
                {...{ save, set, reduced, go }}
                record={journal.record}
              />
            ) : garden ? (
              <Garden
                {...{ save, set, start, reduced, go }}
                treasure={screen === "treasures"}
                showDetails={details}
                width={w}
              />
            ) : Panel ? (
              <View
                style={[s.panel, { width: w, paddingVertical: 23, gap: 13 }]}
              >
                <Panel {...state} {...{ go, start, details }} />
              </View>
            ) : null}
          </ScrollView>
          {!hideDock && <Dock width={w} screen={screen} go={go} />}
        </SafeAreaView>
      )}
    </ImageBackground>
  );
}
