import { album, archive } from "../engine/trophies";
import { mergeWorld } from "./world";
import { initial, type RecordEntry, type Save } from "./game";
import { resumeUnlocked } from "./levels";
import { trimUnlockedToBudget } from "./coins";

function mergeRecord(account: RecordEntry, incoming: RecordEntry): RecordEntry {
  const best = Math.min(account.best, incoming.best);
  // A path identifies a variant. Keep its seed, parent seeds and route together.
  const flowers = account.flowers.slice();
  const paths = new Set(flowers.map((flower) => flower.path.join()));
  for (const flower of incoming.flowers) {
    if (!paths.has(flower.path.join())) flowers.push(flower);
  }
  // Keep the displayed account flower first. Reserve one of the five slots for
  // a best route if it is available (older saves can have only the best count).
  const retained = flowers.slice(0, 5);
  const fastest = flowers.find((flower) => flower.path.length === best);
  if (fastest && !retained.includes(fastest)) retained[4] = fastest;
  return { best, flowers: retained };
}

// Both saves must already belong to the player. Combining them is a union,
// never a reset. The server separately validates the combined save.
export function mergeProgress(account: Save, incoming: Save): Save {
  const records = { ...account.records };
  for (const [key, record] of Object.entries(incoming.records)) {
    records[key] = records[key] ? mergeRecord(records[key], record) : record;
  }
  const runs = { ...account.runs };
  for (const [key, run] of Object.entries(incoming.runs)) {
    // No per-run timestamp exists. Keep the longer attempt and let the
    // account win ties. A replay can coexist with an already solved record.
    if (!runs[key] || run.path.length > runs[key].path.length) runs[key] = run;
  }
  const crosses = [...new Set([...account.crosses, ...incoming.crosses])];
  if (crosses.length > 10000)
    throw Error("Combined garden exceeds the account limit of 10,000 crosses.");

  const current = incoming.runs[incoming.current.key]?.path.length
    ? incoming.current
    : account.current;
  let world = mergeWorld(account.world, incoming.world);
  if (account.order.length || incoming.order.length) {
    world ??= {};
    world.trophyAlbum = archive([...album(account), ...album(incoming)]);
  }
  return trimUnlockedToBudget(
    resumeUnlocked({
      ...account,
      ...(world ? { world } : {}),
      current,
      order: [...new Set([...account.order, ...incoming.order])],
      records,
      runs,
      crosses,
      // Never reset a customized account setting with a fresh guest default.
      sound: account.sound === initial.sound ? incoming.sound : account.sound,
      vibrate:
        account.vibrate === initial.vibrate
          ? incoming.vibrate
          : account.vibrate,
      pip: account.pip === initial.pip ? incoming.pip : account.pip,
      night: account.night === initial.night ? incoming.night : account.night,
      ...(!account.companion && incoming.companion
        ? { companion: incoming.companion }
        : {}),
    }),
  );
}
