import { soundPacks, type SoundPackId } from "../src/content/market";

// One context allows overlapping tones without an HTML media load per merge.
let context: AudioContext | undefined;
let activePack: SoundPackId = "marimba";
// Keep the most recent four maximum-power chords when inputs overlap.
const voices = new Set<OscillatorNode>();
export function setSoundPack(pack?: string) {
  activePack =
    pack && pack in soundPacks ? (pack as SoundPackId) : "marimba";
}
export function prepare() {
  return () => {};
}
export function play(p: number, chord = false, bass = false, power = 0) {
  if (typeof AudioContext === "undefined") return;
  try {
    const ctx = (context ??= new AudioContext());
    sound(ctx, p, chord, bass, power);
  } catch {
    // A restricted audio context must never interrupt the move.
  }
}
function sound(
  ctx: AudioContext,
  p: number,
  chord: boolean,
  bass: boolean,
  power: number,
) {
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  const now = ctx.currentTime;
  const root = (p % 5) + (p < 10 ? 5 : 0);
  for (const index of chord
    ? [
        root,
        (root + 2) % 10,
        (root + 4) % 10,
        ...(power >= 6 ? [(root + 7) % 10] : []),
        ...(power >= 10 ? [(root + 9) % 10] : []),
      ]
    : [root]) {
    const semitones = [0, 3, 5, 7, 10][index % 5] + (index >= 5 ? 12 : 0);
    for (const ratio of bass && index === root ? [1, 0.5] : [1]) {
      if (voices.size >= 24) {
        const oldest = voices.values().next().value;
        if (oldest) {
          voices.delete(oldest);
          oldest.stop(now);
        }
      }
      const preset = soundPacks[activePack];
      const voice = ctx.createOscillator();
      const gain = ctx.createGain();
      voice.type = preset.wave;
      voice.detune.value = preset.detune;
      voice.frequency.value = 261.63 * 2 ** (semitones / 12) * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(
        (chord ? 0.09 : 0.17) * ratio,
        now + preset.attack,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + preset.decay);
      voice.connect(gain).connect(ctx.destination);
      voice.onended = () => {
        voices.delete(voice);
        voice.disconnect();
        gain.disconnect();
      };
      voice.start(now);
      voices.add(voice);
      voice.stop(now + preset.decay);
    }
  }
}
