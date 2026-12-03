import { obfuscate, deobfuscate } from './crypto';
import { isPaymentsEnabled } from './featureFlags';

const toBase64 = (bytes: Uint8Array): string => {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
};

const fromBase64 = (b64: string): Uint8Array => {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const getSubtleCrypto = (): SubtleCrypto | null => {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto.subtle;
  }
  return null;
};

const deriveAesKey = async (saltHex: string): Promise<CryptoKey> => {
  const subtle = getSubtleCrypto();
  if (!subtle) {
    throw new Error('Web Crypto SubtleCrypto is not available in this runtime.');
  }
  const enc = new TextEncoder();
  const keyMaterial = await subtle.digest('SHA-256', enc.encode(saltHex));
  return subtle.importKey('raw', keyMaterial, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
};

/**
 * Computes a SHA-256 hex digest (used for Zero-PII ownerUsernameHash in /api/checkout).
 */
export const sha256Hex = async (input: string): Promise<string> => {
  const subtle = getSubtleCrypto();
  if (!subtle) {
    throw new Error('Web Crypto SubtleCrypto is not available.');
  }
  const digest = await subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

/**
 * Encrypts plaintext using Web Crypto AES-256-GCM with a random 12-byte IV.
 * Output format: "aesgcm:<base64(iv)>:<base64(ciphertext)>"
 */
export const encryptWithAesGcm = async (plaintext: string, saltHex: string): Promise<string> => {
  const subtle = getSubtleCrypto();
  if (!subtle || !saltHex) {
    return obfuscate(plaintext);
  }
  const key = await deriveAesKey(saltHex);
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuffer = await subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return `aesgcm:${toBase64(iv)}:${toBase64(new Uint8Array(cipherBuffer))}`;
};

/**
 * Decrypts an AES-256-GCM payload ("aesgcm:<iv>:<cipher>") or falls back safely
 * to legacy XOR deobfuscate() for backward compatibility.
 */
export const decryptWithAesGcm = async (payload: string, saltHex?: string): Promise<string> => {
  if (!payload.startsWith('aesgcm:')) {
    return deobfuscate(payload);
  }
  const subtle = getSubtleCrypto();
  if (!subtle || !saltHex) {
    throw new Error('Missing decryption salt or Web Crypto support.');
  }
  const parts = payload.split(':');
  if (parts.length !== 3) {
    throw new Error('Malformed AES-GCM payload.');
  }
  const iv = fromBase64(parts[1]);
  const ciphertext = fromBase64(parts[2]);
  const key = await deriveAesKey(saltHex);
  const plainBuffer = await subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(iv) },
    key,
    new Uint8Array(ciphertext)
  );
  return new TextDecoder().decode(plainBuffer);
};

/**
 * Feature-flagged convenience wrapper: uses AES-256-GCM when commercial payments
 * are enabled and a decryptionSalt is supplied, otherwise falls back to legacy obfuscate().
 */
export const protectPayload = async (plaintext: string, saltHex?: string): Promise<string> => {
  if (isPaymentsEnabled() && saltHex) {
    return encryptWithAesGcm(plaintext, saltHex);
  }
  return obfuscate(plaintext);
};
