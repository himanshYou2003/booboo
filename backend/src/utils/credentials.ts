import { randomBytes, createHash, scrypt } from "node:crypto";

export const digest = (v: string) =>
  createHash("sha256").update(v).digest("hex");
export const random = () => randomBytes(32).toString("base64url");
export function hash(password: string, salt: string) {
  return new Promise<Buffer>((ok, fail) =>
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (e, b) => (e ? fail(e) : ok(b)),
    ),
  );
}
