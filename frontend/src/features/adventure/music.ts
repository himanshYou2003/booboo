// Each guardian has a melody in the ten pitches available on every platform.
// The opening phrase grows by two notes each time the clearing is restored.
const themes: Record<number, [number, string]> = {
  25: [145, "02575420"],
  50: [246, "20453210"],
  100: [260, "04213210"],
  150: [168, "02472540"],
  200: [188, "87535420"],
  250: [230, "64216420"],
  300: [185, "95745752"],
  350: [205, "21357642"],
  400: [153, "01345795"],
  450: [168, "32457432"],
  500: [152, "02457975"],
  550: [210, "53135753"],
  600: [173, "40427240"],
  650: [243, "65324542"],
  700: [167, "05752795"],
  750: [195, "59765742"],
  800: [189, "31437853"],
  850: [148, "24757420"],
  900: [228, "89754210"],
  950: [196, "02135742"],
  1000: [211, "02457985"],
};
export function guardianSong(level: number, stage: number) {
  const [beat, melody] = themes[level];
  return {
    beat,
    notes: Array.from(melody.slice(0, 4 + stage * 2), (pitch) => {
      const n = Number(pitch);
      return n < 5 ? n + 10 : n - 5;
    }),
  };
}
