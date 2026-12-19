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
export function play(p: number, chord = false, bass = false) {
  const n = (p % 5) + (p < 10 ? 5 : 0);
  for (const index of chord ? [n, (n + 2) % 10, (n + 4) % 10] : [n]) {
    const player = createAudioPlayer(notes[index]);
    if (bass) {
      const low = createAudioPlayer(notes[index]);
      low.setPlaybackRate(0.5);
      low.volume = 0.27;
      low.play();
      setTimeout(() => low.remove(), 2400);
    }
    player.volume = chord ? 0.45 : 0.75;
    player.play();
    setTimeout(() => player.remove(), 1300);
  }
}
