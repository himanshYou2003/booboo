import { createAudioPlayer } from "expo-audio";
const notes = [
  require("../../assets/sounds/0.wav"),
  require("../../assets/sounds/1.wav"),
  require("../../assets/sounds/2.wav"),
  require("../../assets/sounds/3.wav"),
  require("../../assets/sounds/4.wav"),
  require("../../assets/sounds/5.wav"),
  require("../../assets/sounds/6.wav"),
  require("../../assets/sounds/7.wav"),
  require("../../assets/sounds/8.wav"),
  require("../../assets/sounds/9.wav"),
];
// Ten regular voices and a lower octave. Reuse decoders
// between moves and spread preparation over frames outside the collision.
type Voice = ReturnType<typeof createAudioPlayer>;
const pool = new Map<number, Voice>();
let packRate = 1;
export function setSoundPack(pack?: string) {
  packRate =
    pack === "music_box"
      ? 1.12
      : pack === "harp"
        ? 0.94
        : pack === "crystal_bells"
          ? 1.25
          : 1;
}
function voice(index: number, low = false) {
  const id = index + (low ? 10 : 0);
  let player = pool.get(id);
  if (!player) {
    player = createAudioPlayer(notes[index]);
    if (low) player.setPlaybackRate(0.5);
    pool.set(id, player);
  }
  return player;
}
export function prepare() {
  let index = 0;
  const nextFrame = () => {
    while (pool.has(index)) index++;
    return index < notes.length * 2 ? requestAnimationFrame(load) : undefined;
  };
  let frame = nextFrame();
  function load() {
    try {
      voice(index % notes.length, index >= notes.length);
    } catch {
      return;
    }
    frame = nextFrame();
  }
  return () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
  };
}
function strike(index: number, volume: number, low = false) {
  try {
    const player = voice(index, low);
    player.setPlaybackRate((low ? 0.5 : 1) * packRate);
    player.volume = volume;
    if (player.currentTime > 0 || player.playing)
      void player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
    else player.play();
  } catch {
    /* A device without audio output must still accept the move. */
  }
}
export function play(p: number, chord = false, bass = false, power = 0) {
  const n = (p % 5) + (p < 10 ? 5 : 0);
  const voices = chord ? [n, (n + 2) % 10, (n + 4) % 10] : [n];
  if (power >= 6) voices.push((n + 7) % 10);
  if (power >= 10) voices.push((n + 9) % 10);
  for (const index of voices) strike(index, chord ? 0.36 : 0.64);
  if (bass) strike(n, 0.32, true);
}
