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
import { Gesture, GestureDetector } from "react-native-gesture-handler";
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
import { TogetherInbox } from "../features/together/Together";
import { recordMetric } from "../progress/metrics";
import { invitation } from "../features/together/invite";
import {
  NavigationContainer,
  useNavigationContainerRef,
  StackRouter,
  StackActions,
  type NavigationAction,
  useNavigationBuilder,
  CommonActions,
} from "@react-navigation/native";
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { screens, Routes } from "./routes";
import { nextStack } from "./stack";
import { clearScreenTabs } from "./tabState";
import { useGame, GameState, PlayerProps } from "../hooks/useGame";
import { panels } from "./panels";
import { Meadow } from "../components/Meadow";
import { setSoundPack } from "../platform/audio";
const Stack = createNativeStackNavigator<Routes>();
const Context = React.createContext<GameState | null>(null);

export function GameNavigator(props: PlayerProps) {
  const state = useGame(props);
  const nav = useNavigationContainerRef<Routes>();
  const { ready } = state;
  const { receive } = state;
  const planted = React.useRef(state.save.order.length);
  planted.current = state.save.order.length;
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    function handle(url: string | null) {
      if (!url || !alive || !nav.isReady()) return;
      const data = invitation(url);
      if (!data) return;
      if (data.kind === "puzzle") {
        recordMetric("challengeOpen");
        if (!planted.current) recordMetric("invitedStart");
      }
      receive(data);
      nav.resetRoot({
        index: 1,
        routes: [
          { name: "home" },
          { name: data.kind === "music" ? "symphony" : "together" },
        ],
      });
      if (Platform.OS === "web")
        window.history.replaceState(null, "", window.location.pathname);
    }
    if (Platform.OS === "web") handle(window.location.href);
    else Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener("url", (e) => handle(e.url));
    return () => {
      alive = false;
      sub.remove();
    };
  }, [ready, nav, receive]);
  useEffect(() => {
    setSoundPack(state.save.world?.soundPack);
  }, [state.save.world?.soundPack]);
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
          <TogetherInbox save={state.save} set={state.set}>
            <GameStack />
          </TogetherInbox>
        </NavigationContainer>
      </CompanionSession>
    </Context.Provider>
  );
}
// Keep React Navigation's history and hardware back handling. Render the
// active route in one persistent host so blur and focus cannot leave an
// empty native screen between them, even during a multi-route reset.
const GameStack = React.memo(function GameStack() {
  const { state, descriptors, render, navigation } = useNavigationBuilder(
    StackRouter,
    {
      initialRouteName: "home",
      children: screens.map((name) => (
        <Stack.Screen key={name} name={name} component={Scene} />
      )),
    },
  );
  const current = state.routes[state.index];
  const screen = current.name as Screen;
  const { width } = useWindowDimensions();
  const w = Math.min(width - 2 * t.spacing.gutter, t.spacing.panel);
  return render(
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>{descriptors[current.key].render()}</View>
      <Dock
        width={w}
        screen={screen}
        go={(q) =>
          switchScreen(
            screen,
            q,
            navigation.dispatch,
            state.routes.map((r) => r.name),
          )
        }
      />
    </View>,
  );
});

function switchScreen(
  screen: Screen,
  q: Screen,
  dispatch: (action: NavigationAction) => void,
  names: string[],
) {
  if (q === screen) return;
  if (q === "home") clearScreenTabs();
  const current = names as Screen[];
  const next = nextStack(current, q);

  // Fast path: pure single push onto the existing stack preserves route keys
  // and native stack history without resetting.
  if (
    next.length === current.length + 1 &&
    current.every((name, i) => name === next[i])
  ) {
    dispatch(StackActions.push(q));
    return;
  }

  dispatch(
    CommonActions.reset({
      index: next.length - 1,
      routes: next.map((name) => ({ name })),
    }),
  );
}

type RouteProps = NativeStackScreenProps<Routes, Screen>;
function Scene(props: RouteProps) {
  const { save } = React.useContext(Context)!;
  return (
    <ScreenDialogue screen={props.route.name} save={save}>
      <ActiveScreen {...props} />
    </ScreenDialogue>
  );
}
function ActiveScreen({ navigation, route }: RouteProps) {
  const state = React.useContext(Context)!;
  const { save, set, error, user, show, journal, reduced } = state;
  const { width, height } = useWindowDimensions();
  const screen = route.name;
  useEffect(() => {
    if (screen === "living") recordMetric("garden");
  }, [screen]);
  const scroll = React.useRef<ScrollView>(null);
  const [directory, toggleDirectory] = React.useState(false);
  function go(q: Screen) {
    switchScreen(
      screen,
      q,
      navigation.dispatch,
      navigation.getState().routes.map((r) => r.name),
    );
  }
  const back = () =>
    directory
      ? toggleDirectory(false)
      : navigation.canGoBack()
        ? navigation.goBack()
        : go("home");
  function start(q: Puzzle) {
    if (save.records[q.key]) recordMetric("replay");
    state.receive(undefined);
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
  const roaming =
    save.pip &&
    !home &&
    !game &&
    !win &&
    screen !== "classic" &&
    screen !== "living";
  const Panel =
    screen === "classic" || home || game || treasures ? null : panels[screen];
  const content = (
    <View
      testID="active-screen"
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
        <Valley
          secret={save.current.mode === "secret"}
          theme={save.world?.boardTheme}
        />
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
          {home ? (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                paddingVertical: Math.min(gap, 10),
                overflow: "hidden",
              }}
            >
              {error && <Text style={s.text}>Progress could not be saved.</Text>}
              <Home
                {...{ save, start, go, reduced }}
                user={user?.name}
                width={w}
              />
            </View>
          ) : (
            <ScrollView
              ref={scroll}
              key={screen}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent:
                  game || win || screen === "signin" || screen === "signup"
                    ? "center"
                    : "flex-start",
                alignItems: "center",
                paddingVertical: game || win || ranking ? 6 : 8,
                gap: game || win || ranking ? 0 : gap,
              }}
              bounces={false}
            >
              {error && <Text style={s.text}>Progress could not be saved.</Text>}
              {game ? (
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
                      : [s.panel, { width: w, paddingVertical: 10, gap: 12 }]
                  }
                >
                  <Panel {...state} {...{ go, start, details }} />
                </View>
              ) : null}
            </ScrollView>
          )}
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
    </View>
  );
  if (Platform.OS !== "ios") return content;

  const edgeBack = Gesture.Pan()
    .enabled(directory || navigation.canGoBack())
    .hitSlop({ left: 0, width: 20 })
    .activeOffsetX(12)
    .failOffsetY([-15, 15])
    .runOnJS(true)
    .onEnd(({ translationX, velocityX }) => {
      if (navigation.isFocused() && (translationX > 75 || velocityX > 550))
        back();
    });
  return <GestureDetector gesture={edgeBack}>{content}</GestureDetector>;
}
