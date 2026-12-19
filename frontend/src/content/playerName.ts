// Shared by registration and the API. Keep this out of saves and public standings.
export function normalizePlayerName(input: string): string | undefined {
  const name = input.normalize("NFC").trim().replace(/ +/g, " ");
  if (
    Array.from(name).length > 20 ||
    !/^\p{L}[\p{L}\p{M}]*(?:[ ’'·-][\p{L}][\p{L}\p{M}]*)*$/u.test(name)
  )
    return undefined;
  return name;
}
