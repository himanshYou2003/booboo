// One context allows overlapping tones without an HTML media load per merge.
let context: AudioContext | undefined;
export function play(p: number, chord = false, bass = false) {
  if (typeof AudioContext === "undefined") return;
  const ctx = (context ??= new AudioContext());
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  const now = ctx.currentTime;
  const root = (p % 5) + (p < 10 ? 5 : 0);
  for (const index of chord
    ? [root, (root + 2) % 10, (root + 4) % 10]
    : [root]) {
    const semitones = [0, 3, 5, 7, 10][index % 5] + (index >= 5 ? 12 : 0);
    for (const ratio of bass ? [1, 0.5] : [1]) {
      const voice = ctx.createOscillator();
      const gain = ctx.createGain();
      voice.frequency.value = 261.63 * 2 ** (semitones / 12) * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(
        (chord ? 0.09 : 0.17) * ratio,
        now + 0.018,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1);
      voice.connect(gain).connect(ctx.destination);
      voice.start(now);
      voice.stop(now + 1);
    }
  }
}
