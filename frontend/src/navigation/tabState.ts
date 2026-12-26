import { useCallback, useState } from "react";

const activeTabs = new Map<string, string>();

/**
 * Persists a screen's active tab across route push/pop transitions so pressing
 * Back returns the user to the exact tab they navigated from (e.g.
 * My Garden [Spaces] -> Market -> Back -> My Garden [Spaces]).
 */
export function useScreenTab<T extends string>(
  key: string,
  initial: T,
): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(
    () => (activeTabs.get(key) as T | undefined) ?? initial,
  );
  const select = useCallback(
    (next: T) => {
      activeTabs.set(key, next);
      setValue(next);
    },
    [key],
  );
  return [value, select];
}

export function clearScreenTabs() {
  activeTabs.clear();
}

