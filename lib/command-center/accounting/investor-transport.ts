import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
// Fixed public-source requests only. Authenticate each direction and keep broker payloads opaque.
export const topic = "gpt11-public-discovery-v1";
type Kind = "request" | "response";
export function signed(key: string, kind: Kind, data: unknown) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), iv);
  cipher.setAAD(Buffer.from(topic + ":" + kind));
  const body = Buffer.concat([
    cipher.update(JSON.stringify(data), "utf8"),
    cipher.final(),
  ]);
  return {
    packet: Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64"),
  };
}
export function verify(key: string, kind: Kind, payload: unknown) {
  if (!payload || typeof payload !== "object") return null;
  const { packet } = payload as { packet?: unknown };
  if (typeof packet !== "string" || packet.length > 56000) return null;
  try {
    const bytes = Buffer.from(packet, "base64");
    const cipher = createDecipheriv(
      "aes-256-gcm",
      Buffer.from(key, "hex"),
      bytes.subarray(0, 12),
    );
    cipher.setAAD(Buffer.from(topic + ":" + kind));
    cipher.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(
      Buffer.concat([
        cipher.update(bytes.subarray(28)),
        cipher.final(),
      ]).toString("utf8"),
    );
  } catch {
    return null;
  }
}
