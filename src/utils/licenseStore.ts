import crypto from 'crypto';

export interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface LicenseRecord {
  licenseCode: string;
  tier: 'premium' | 'premium+';
  orderId: string;
  active: boolean;
  createdAt: number;
  expiresAt: number;
  devices: string[];
  maxDevices: number;
  decryptionSalt: string;
}

export interface OrderRecord {
  orderId: string;
  tier: 'premium' | 'premium+';
  amountIdr: number;
  ownerUsernameHash: string;
  email: string;
  paymentStatus: 'PENDING' | 'PAID' | 'EXPIRED' | 'REFUNDED';
  licenseCode?: string;
  createdAt: number;
  paidAt?: number;
}

// Local in-memory fallback when Cloudflare LICENSE_KV binding is absent (dev/sandbox/unit tests)
const memoryKv = new Map<string, string>();

export const getLicenseKV = (): KVNamespace => {
  const env = process.env as unknown as { LICENSE_KV?: KVNamespace };
  if (env.LICENSE_KV) {
    return env.LICENSE_KV;
  }
  return {
    async get(key: string) {
      return memoryKv.get(key) ?? null;
    },
    async put(key: string, value: string) {
      memoryKv.set(key, value);
    },
  };
};

export const generateLicenseCode = (tier: 'premium' | 'premium+'): string => {
  const prefix = tier === 'premium+' ? 'FLW-PRO' : 'FLW-PER';
  const rand = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `${prefix}-${rand.slice(0, 4)}-${rand.slice(4, 8)}`;
};

export const generateDecryptionSalt = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Verifies Midtrans / gateway SHA-512 webhook signature:
 * SHA512(order_id + status_code + gross_amount + serverKey) === signature_key
 * Uses timingSafeEqual to prevent timing attacks.
 */
export const verifyPaymentWebhookSignature = (
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string,
  serverKey: string
): boolean => {
  if (!orderId || !statusCode || !grossAmount || !signatureKey || !serverKey) {
    return false;
  }
  const expected = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(signatureKey.toLowerCase(), 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
};

export const saveLicenseRecord = async (record: LicenseRecord): Promise<void> => {
  const kv = getLicenseKV();
  await kv.put(`license:${record.licenseCode.toUpperCase()}`, JSON.stringify(record));
};

export const getLicenseRecord = async (licenseCode: string): Promise<LicenseRecord | null> => {
  const kv = getLicenseKV();
  const raw = await kv.get(`license:${licenseCode.trim().toUpperCase()}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LicenseRecord;
  } catch {
    return null;
  }
};

export const saveOrderRecord = async (order: OrderRecord): Promise<void> => {
  const kv = getLicenseKV();
  await kv.put(`order:${order.orderId}`, JSON.stringify(order));
};

export const getOrderRecord = async (orderId: string): Promise<OrderRecord | null> => {
  const kv = getLicenseKV();
  const raw = await kv.get(`order:${orderId}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OrderRecord;
  } catch {
    return null;
  }
};
