import {
  RoamingCompanion,
  CompanionSession,
  ScreenDialogue,
} from "../components/RoamingCompanion";
import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StatusBar,
  useWindowDimensions,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Daybreak } from "../features/gameplay/components/Daybreak";
import { Valley } from "../features/gameplay/components/Valley";
import { PuzzleScreen } from "../features/gameplay/screens/PuzzleScreen";
import { Treasures } from "../features/garden/screens/Garden";
import { canPlay } from "../progress/levels";
import { LevelMap } from "../features/levelMap/screens/LevelMap";
import { Home } from "../features/home/screens/HomeScreen";
import { LakeBackground } from "../features/home/components/LakeBackground";
import { Selection } from "../features/collection/screens/Collection";
import { TopBar } from "../components/TopBar";
import { s } from "../components/controls";
import { Screen, Dock } from "../components/layout";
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
import { Meadow } from "../components/Meadow";
const Stack = createNativeStackNavigator<Routes>();
const Context = React.createContext<GameState | null>(null);

export function GameNavigator(props: PlayerProps) {
  const state = useGame(props);
  const nav = useNavigationContainerRef<Routes>();
  const { ready, set } = state;
  const latestSave = React.useRef(state.save);
  latestSave.current = state.save;
  useEffect(() => {
    if (!ready) return;
    function handle(url: string | null) {
      try {
        if (!url) return;
        const key = new URL(url).searchParams.get("puzzle");
        if (key && /^(classic|daily|trail)\//.test(key)) {
          if (!nav.isReady()) return;
          const current = fromKey(key);
          const allowed = canPlay(latestSave.current, current);
          if (allowed) set((prev) => ({ ...prev, current }));
          nav.resetRoot({
            index: 1,
            routes: [{ name: "home" }, { name: allowed ? "game" : "classic" }],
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
      <CompanionSession
        firstName={state.user?.firstName}
        enabled={state.save.pip}
        reduced={state.reduced}
        id={state.save.companion}
      >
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
      </CompanionSession>
    </Context.Provider>
  );
}
type RouteProps = NativeStackScreenProps<Routes, Screen>;
function Scene(props: RouteProps) {
  const focused = useIsFocused();
  const { save } = React.useContext(Context)!;
  return focused ? (
    <ScreenDialogue screen={props.route.name} save={save}>
      <ActiveScreen {...props} />
    </ScreenDialogue>
  ) : null;
}
function ActiveScreen({ navigation, route }: RouteProps) {
  const state = React.useContext(Context)!;
  const { save, set, error, user, show, journal, reduced } = state;
  const { width, height } = useWindowDimensions();
  const screen = route.name;
  const scroll = React.useRef<ScrollView>(null);
  const [directory, toggleDirectory] = React.useState(false);
  function go(q: Screen) {
    if (q === screen) return;
    if (q === "home") {
      navigation.reset({ index: 0, routes: [{ name: "home" }] });
    } else if (q === "game") {
      // A new puzzle supersedes previous boards, but keeps its launch screen.
      const names = navigation.getState().routes.map((r) => r.name);
      const latestMap = names.lastIndexOf("classic");
      const history = names.filter(
        (name, i) =>
          name !== "game" &&
          name !== "win" &&
          (name !== "classic" || i === latestMap),
      );
      navigation.reset({
        index: history.length,
        routes: [...history.map((name) => ({ name })), { name: "game" }],
      });
    } else if (q === "help" || q === "win" || q === "classic") {
      navigation.push(q);
    } else
      navigation.dispatch(CommonActions.navigate(q, undefined, { pop: true }));
  }
  const back = () =>
    directory
      ? toggleDirectory(false)
      : navigation.canGoBack()
        ? navigation.goBack()
        : go("home");
  function start(q: Puzzle) {
    if (!canPlay(save, q)) return go("classic");
    set((prev) =>
      prev.current.key === q.key ? prev : { ...prev, current: q },
    );
    go("game");
  }
  function details(value: Selection) {
    show(value);
    go("details");
  }

  const treasures = screen === "treasures";
  const ranking = screen === "ranking";
  const win = screen === "win";
  const game = screen === "game",
    home = screen === "home";
  const w = Math.min(width - 2 * t.spacing.gutter, t.spacing.panel);
  const gap = height < 740 ? t.spacing.compact : t.spacing.regular;
  const roaming = save.pip && !home && !game && !win && screen !== "classic";
  const Panel =
    screen === "classic" || home || game || treasures ? null : panels[screen];
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: screen === "classic" ? t.paper : "#e7f6d3",
      }}
    >
      {home ? (
        <LakeBackground />
      ) : win || ranking ? (
        <Daybreak quiet={ranking} />
      ) : game ? (
        <Valley secret={save.current.mode === "secret"} />
      ) : (
        screen !== "classic" && <Meadow night={treasures && save.night} />
      )}
      <StatusBar
        barStyle={treasures && save.night ? "light-content" : "dark-content"}
      />
      {!home && (
        <TopBar
          night={treasures && save.night}
          width={w}
          back={back}
          home={() => go("home")}
          help={() =>
            screen === "help"
              ? scroll.current?.scrollTo({ y: 0, animated: !reduced })
              : go("help")
          }
        />
      )}
      {screen === "classic" ? (
        <LevelMap
          {...{ save, start, reduced, directory, toggle: toggleDirectory }}
        />
      ) : (
        <SafeAreaView
          edges={home ? ["top", "left", "right"] : ["left", "right"]}
          style={{
            flex: 1,
            backgroundColor: home ? "#fffae610" : undefined,
          }}
        >
          <ScrollView
            ref={scroll}
            key={screen}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: ranking ? "flex-start" : "center",
              alignItems: "center",
              paddingVertical: game || win || ranking ? 6 : gap,
              gap: game || win || ranking ? 0 : gap,
            }}
            bounces={false}
          >
            {error && <Text style={s.text}>Progress could not be saved.</Text>}
            {home ? (
              <Home
                {...{ save, start, go, reduced }}
                user={user?.name}
                width={w}
              />
            ) : game ? (
              <PuzzleScreen
                {...{ save, set, reduced, go }}
                record={journal.record}
              />
            ) : treasures ? (
              <Treasures {...{ save, set, start, reduced }} width={w} />
            ) : Panel ? (
              <View
                style={
                  win || ranking
                    ? { width: w, flexGrow: 1 }
                    : [s.panel, { width: w, paddingVertical: 23, gap: 13 }]
                }
              >
                <Panel {...state} {...{ go, start, details }} />
              </View>
            ) : null}
          </ScrollView>
          {roaming && (
            <View
              style={{
                alignSelf: "center",
                width: w,
                height: height < 700 ? 52 : 68,
              }}
            >
              <RoamingCompanion
                id={save.companion}
                reduced={reduced}
                size={height < 700 ? 36 : 43}
              />
            </View>
          )}
        </SafeAreaView>
      )}
      <Dock width={w} screen={screen} go={go} />
    </View>
  );
}
