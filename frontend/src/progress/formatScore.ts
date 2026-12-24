// Only the home ribbon has a fixed budget. Score details keep the exact value.
export function ribbonScore(value: number) {
  if (!Number.isSafeInteger(value) || value < 0) return "—";
  if (value < 10000) return value.toLocaleString("en-US");
  const suffixes = ["", "K", "M", "B", "T", "Q"];
  let unit = 1;
  while (value >= 1000 ** (unit + 1)) unit++;
  const scaled = value / 1000 ** unit;
  const rounded = Number(scaled.toFixed(scaled < 100 ? 1 : 0));
  return rounded === 1000 ? "1" + suffixes[unit + 1] : rounded + suffixes[unit];
}
