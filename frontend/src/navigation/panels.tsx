import { Legendary } from "../features/gameplay/components/Legendary";
import { Adventure } from "../features/adventure/Adventure";
import { LivingGarden } from "../features/living/LivingGarden";
import { MarketScreen } from "../features/market/MarketScreen";
import { Together } from "../features/together/Together";
import { Community, DailyCommunity } from "../features/community/Community";
import { SocialHub } from "../features/social/SocialHub";
import { Botany } from "../features/botany/Botany";
import { Symphony } from "../features/symphony/Symphony";
import React from "react";
import { ScreenProps } from "../hooks/useGame";
import { Discoveries } from "../features/achievements/screens/Discoveries";
import { DailyChallenge } from "../features/dailyChallenge/screens/DailyChallenge";
import { Explore } from "../features/explore/screens/Explore";
import { Scorebook } from "../features/home/screens/Scorebook";
import { Modes } from "../features/home/screens/HomeScreen";
import { Auth } from "../features/auth/screens/AuthScreen";
import {
  Details,
  Card,
  Album,
} from "../features/collection/screens/Collection";

import { Screen, Heading, Tile } from "../components/layout";

import { ProfileScreen } from "../features/profile/screens/ProfileScreen";
import { HelpScreen } from "../features/settings/screens/HelpScreen";
import { SettingsScreen } from "../features/settings/screens/SettingsScreen";
import { WinScreen } from "../features/gameplay/screens/WinScreen";
import { Results } from "../features/leaderboard/screens/ResultsScreen";
type PanelName = Exclude<Screen, "home" | "game" | "classic" | "treasures">;
type Panel = React.ComponentType<ScreenProps>;
const scores =
  (history: boolean): Panel =>
  ({ user, save, go, journal }) => (
    <Results
      {...{ user, save, go, history }}
      revision={journal.revision}
      items={journal.items}
    />
  );
const auth =
  (mode: "signin" | "signup"): Panel =>
  ({ go, save, setUser }) => <Auth {...{ go, save, mode }} done={setUser} />;
const collection =
  (mode: "trails" | "masterpiece"): Panel =>
  ({ save, start }) => (
    <>
      <Heading
        label="Puzzle collection"
        title={mode === "trails" ? "Butterfly trails" : "Masterpiece"}
      />
      <Explore {...{ mode, save, start }} />
    </>
  );

// Adding a route requires a renderer or an explicit full-screen layout.
export const panels: Record<PanelName, Panel> = {
  fusion: Legendary,
  season: (props) => <Adventure {...props} seasonal />,
  adventure: Adventure,
  living: LivingGarden,
  market: MarketScreen,
  community: Community,
  social: SocialHub,
  together: Together,
  botany: Botany,
  symphony: Symphony,
  explore: ({ save, go, start }) => <Modes {...{ save, go, start }} />,
  daily: (props) => (
    <>
      <Heading label="Puzzle collection" title="Daily Seed" />
      <DailyChallenge {...props} />
      <DailyCommunity {...props} />
    </>
  ),
  trails: collection("trails"),
  masterpiece: collection("masterpiece"),
  profile: ProfileScreen,
  signin: auth("signin"),
  signup: auth("signup"),
  ranking: scores(false),
  history: scores(true),
  stats: Scorebook,
  collection: ({ save, details, go }) => (
    <>
      <Album save={save} show={details} />
      <Tile title="Discoveries" icon="star" action={() => go("discoveries")} />
      {save.order.length >= 1 && (
        <Tile title="Treasures" icon="garden" action={() => go("treasures")} />
      )}
    </>
  ),
  discoveries: ({ save, start }) => <Discoveries save={save} start={start} />,
  details: ({ selection, save, start, show, go }) =>
    selection ? (
      <Details
        {...{ selection, save, start, show }}
        card={() => go("postcard")}
      />
    ) : null,
  postcard: ({ selection }) =>
    selection ? <Card selection={selection} /> : null,
  settings: SettingsScreen,
  help: HelpScreen,
  win: WinScreen,
};
