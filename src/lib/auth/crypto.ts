import type { SessionPayload } from "@/types/auth";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/**
 * Resolves the HMAC signing secret.
 * - Uses `process.env.AUTH_SECRET` when configured.
 * - Only falls back to an ephemeral-purpose dev string outside production or
 *   when `ALLOW_DEV_AUTH=true`. Production deployments MUST set `AUTH_SECRET`.
 */
function getSigningSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured) {
    return configured;
  }

  const devAllowed =
    process.env.ALLOW_DEV_AUTH === "true" ||
    (process.env.ALLOW_DEV_AUTH !== "false" &&
      process.env.NODE_ENV !== "production");

  if (!devAllowed) {
    throw new Error(
      "AUTH_SECRET is required in production. Set AUTH_SECRET in your environment."
    );
  }

  return "evalai-local-development-signing-key-do-not-use-in-production";
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (padded.length % 4)) % 4;
    const binary = atob(`${padded}${"=".repeat(padLength)}`);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function signPayload<T extends object>(payload: T): Promise<string> {
  const key = await importHmacKey();
  const payloadBytes = encoder.encode(JSON.stringify(payload));
  const payloadB64 = bytesToBase64Url(payloadBytes);
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64))
  );
  return `${payloadB64}.${bytesToBase64Url(signature)}`;
}

export async function verifySignedPayload<T extends { exp?: number }>(
  token: string | undefined | null
): Promise<T | null> {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) return null;

  const providedSig = base64UrlToBytes(signatureB64);
  if (!providedSig) return null;

  try {
    const key = await importHmacKey();
    const expectedSig = new Uint8Array(
      await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64))
    );

    if (!timingSafeEqual(providedSig, expectedSig)) {
      return null;
    }

    const payloadBytes = base64UrlToBytes(payloadB64);
    if (!payloadBytes) return null;

    const parsed = JSON.parse(decoder.decode(payloadBytes)) as T;
    const now = Math.floor(Date.now() / 1000);
    if (typeof parsed.exp === "number" && parsed.exp <= now) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return signPayload(payload);
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  const payload = await verifySignedPayload<SessionPayload>(token);
  if (!payload) return null;

  if (
    !payload.userId ||
    !payload.email ||
    (payload.role !== "admin" &&
      payload.role !== "teacher" &&
      payload.role !== "student")
  ) {
    return null;
  }

  return payload;
}
