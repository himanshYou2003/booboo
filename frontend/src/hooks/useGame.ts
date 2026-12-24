import type { Invitation } from "../features/together/invite";
import { useState, useEffect } from "react";
import { AccessibilityInfo } from "react-native";
import { useBackup } from "../features/backup/hooks/useBackup";
import { Account } from "../features/auth/services/session";
import { Selection } from "../features/collection/screens/Collection";

import { Screen } from "../components/layout";
import { useProgress } from "../store/progress";
import { Puzzle } from "../content/catalog";
import { useJournal } from "../features/leaderboard/hooks/useJournal";
export type PlayerProps = {
  user: Account | null;
  setUser: (u: Account | null) => void;
};
export function useGame({ user, setUser }: PlayerProps) {
  const { save, set, ready, error } = useProgress(user?.name);
  const backup = useBackup(save, ready, set, user);
  const journal = useJournal(user, backup.synced, save.records);

  const [invite, receive] = useState<Invitation>();
  const [selection, show] = useState<Selection>();
  const [reduced, reduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(reduce);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      reduce,
    );
    return () => sub.remove();
  }, []);

  return {
    save,
    set,
    ready,
    error,
    backup,
    journal,
    user,
    setUser,
    invite,
    receive,
    selection,
    show,
    reduced,
  };
}
export type GameState = ReturnType<typeof useGame>;
export type ScreenProps = GameState & {
  go: (s: Screen) => void;
  start: (p: Puzzle) => void;
  details: (s: Selection) => void;
};
