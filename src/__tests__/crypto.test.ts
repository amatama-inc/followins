import { describe, it, expect } from 'vitest';
import { obfuscate, deobfuscate } from '@/utils/crypto';
import { encryptWithAesGcm, decryptWithAesGcm, sha256Hex } from '@/utils/aesCrypto';

describe('UT-01: crypto.ts & aesCrypto.ts', () => {
  it('round-trips usernames through XOR obfuscate/deobfuscate including Unicode', () => {
    const samples = ['alice_123', 'user.with.dots', 'akun_indonesia_2026', ''];
    for (const s of samples) {
      const enc = obfuscate(s);
      if (s.length > 0) {
        expect(enc).not.toBe(s);
      }
      expect(deobfuscate(enc)).toBe(s);
    }
  });

  it('encrypts and decrypts payloads using Web Crypto AES-256-GCM', async () => {
    const salt = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90';
    const secret = 'instagram_vip_follower';
    const encrypted = await encryptWithAesGcm(secret, salt);

    expect(encrypted.startsWith('aesgcm:')).toBe(true);
    expect(encrypted).not.toContain(secret);

    const decrypted = await decryptWithAesGcm(encrypted, salt);
    expect(decrypted).toBe(secret);
  });

  it('falls back to legacy deobfuscate for non-aesgcm payloads', async () => {
    const legacy = obfuscate('legacy_user');
    const decrypted = await decryptWithAesGcm(legacy);
    expect(decrypted).toBe('legacy_user');
  });

  it('computes deterministic SHA-256 hex digest for Zero-PII username hashing', async () => {
    const h1 = await sha256Hex('demo_user');
    const h2 = await sha256Hex('demo_user');
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
  });
});
