import {
  hardCrypto,
  hardGlobals,
  isTampered,
  verifyCryptoIntegrity,
} from './cryptoIntegrity';

const DB_NAME = 'forsure-ace-web';
const DB_VERSION = 1;
const ANCHOR_STORE = 'anchors';
const SECRET_STORE = 'secrets';
const ANCHOR_ID = 'aegis-web-anchor-v1';
const FORMAT_VERSION = 1;
const PROBE_KEY = '__aegis_web_enclave_probe__';
const WRITE_LOCK_NAME = 'forsure-ace-web-write-v1';
const TRANSIENT_BACKOFF_MS = [50, 150, 400] as const;
const DEFAULT_APP_ID = 'forsure';
const PRODUCTION_HOSTS = new Set(['forsure.fans', 'www.forsure.fans']);

type TxMode = 'readonly' | 'readwrite';

interface WebEnclaveAnchorRecord {
  id: string;
  key: CryptoKey;
  createdAt: number;
  revisions?: Array<{ key: string; revision: number; deleted: boolean }>;
}

interface WebEnclaveSecretRecord {
  id: string;
  version: number;
  revision: number;
  iv: ArrayBuffer;
  ciphertext: ArrayBuffer;
  createdAt: number;
  updatedAt: number;
}

export class WebAegisEnclaveUnavailableError extends Error {
  constructor(reason: string) {
    super(`E2EE_WEB_ENCLAVE_UNAVAILABLE:${reason}`);
    this.name = 'WebAegisEnclaveUnavailableError';
  }
}

export class WebAegisEnclaveAnchorMissingError extends Error {
  constructor() {
    super('E2EE_WEB_ENCLAVE_ANCHOR_MISSING');
    this.name = 'WebAegisEnclaveAnchorMissingError';
  }
}

export class WebAegisEnclaveIntegrityError extends Error {
  constructor(key: string, cause?: unknown) {
    super(`E2EE_WEB_ENCLAVE_INTEGRITY_FAILED:${key}`);
    this.name = 'WebAegisEnclaveIntegrityError';
    if (cause !== undefined) {
      Object.defineProperty(this, 'cause', { value: cause, enumerable: false });
    }
  }
}

export interface WebAegisEnclaveHealth {
  available: boolean;
  roundTripOk: boolean;
  anchorPresent: boolean;
  persistentStorage: boolean | null;
  persistenceRequested: boolean;
  warning: string | null;
}

let dbPromise: Promise<IDBDatabase> | null = null;
let persistenceRequest: Promise<boolean> | null = null;
let writeTail: Promise<void> = Promise.resolve();

function requireBrowserPrimitives(): void {
  if (!globalThis.crypto?.subtle) {
    throw new WebAegisEnclaveUnavailableError('webcrypto');
  }
  if (typeof globalThis.indexedDB === 'undefined') {
    throw new WebAegisEnclaveUnavailableError('indexeddb');
  }
  if (!verifyCryptoIntegrity() || isTampered()) {
    throw new WebAegisEnclaveUnavailableError('crypto_integrity_failed');
  }
}

function legacyOriginBinding(): string {
  try {
    const origin = globalThis.location?.origin;
    return origin && origin !== 'null' ? origin : 'opaque-origin';
  } catch {
    return 'opaque-origin';
  }
}

function configuredAegisId(name: 'VITE_AEGIS_APP_ID' | 'VITE_AEGIS_ENVIRONMENT_ID'): string | null {
  const value = import.meta.env[name];
  return typeof value === 'string' && /^[a-z0-9_-]{1,32}$/i.test(value.trim())
    ? value.trim().toLowerCase()
    : null;
}

export function resolveWebAegisLogicalIdentity(hostname = globalThis.location?.hostname ?? ''): {
  appId: string;
  environmentId: string;
} {
  const appId = configuredAegisId('VITE_AEGIS_APP_ID') ?? DEFAULT_APP_ID;
  const configuredEnvironment = configuredAegisId('VITE_AEGIS_ENVIRONMENT_ID');
  const normalizedHost = hostname.trim().toLowerCase();
  return {
    appId,
    environmentId: configuredEnvironment
      ?? (PRODUCTION_HOSTS.has(normalizedHost) ? 'prod' : 'dev'),
  };
}

function buildAad(key: string, revision: number): Uint8Array {
  const { appId, environmentId } = resolveWebAegisLogicalIdentity();
  return new hardGlobals.TextEncoder().encode(
    `${appId}:${environmentId}:${key}:v${FORMAT_VERSION}:r${revision}`,
  );
}

function buildLegacyAad(key: string, revision: number): Uint8Array {
  return new hardGlobals.TextEncoder().encode(
    `forsure-ace-web|${legacyOriginBinding()}|${key}|v${FORMAT_VERSION}|r${revision}`,
  );
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function isTransientIndexedDbError(error: unknown): boolean {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'InvalidStateError' || name === 'TransactionInactiveError') return true;
  const message = error instanceof Error ? error.message : String(error ?? '');
  return message.includes('database connection is closing')
    || message.includes('transaction has finished');
}

function openWebEnclaveDb(): Promise<IDBDatabase> {
  requireBrowserPrimitives();
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = hardGlobals.idbOpen(DB_NAME, DB_VERSION);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
    request.onblocked = () => {
      dbPromise = null;
      reject(new WebAegisEnclaveUnavailableError('indexeddb_blocked'));
    };
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ANCHOR_STORE)) {
        db.createObjectStore(ANCHOR_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(SECRET_STORE)) {
        db.createObjectStore(SECRET_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      db.onclose = () => { dbPromise = null; };
      db.onerror = () => { dbPromise = null; };
      resolve(db);
    };
  });

  return dbPromise;
}

async function runTransaction<T>(
  stores: string[],
  mode: TxMode,
  operation: (tx: IDBTransaction) => Promise<T>,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= TRANSIENT_BACKOFF_MS.length; attempt += 1) {
    try {
      const db = await openWebEnclaveDb();
      const tx = db.transaction(stores, mode);
      const completed = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new DOMException('Transaction aborted', 'AbortError'));
      });
      const result = await operation(tx);
      await completed;
      return result;
    } catch (error) {
      lastError = error;
      if (!isTransientIndexedDbError(error) || attempt === TRANSIENT_BACKOFF_MS.length) {
        throw error;
      }
      dbPromise = null;
      await new Promise((resolve) => setTimeout(resolve, TRANSIENT_BACKOFF_MS[attempt]));
    }
  }
  throw lastError;
}

function enqueueWrite<T>(operation: () => Promise<T>): Promise<T> {
  const run = writeTail.then(operation, operation);
  writeTail = run.then(() => undefined, () => undefined);
  return run;
}

function withCrossContextWriteLock<T>(operation: () => Promise<T>): Promise<T> {
  const locks = globalThis.navigator?.locks;
  if (locks?.request) {
    return locks.request(
      WRITE_LOCK_NAME,
      { mode: 'exclusive' },
      () => enqueueWrite(operation),
    );
  }
  return enqueueWrite(operation);
}

async function readAnchor(): Promise<WebEnclaveAnchorRecord | undefined> {
  return runTransaction([ANCHOR_STORE], 'readonly', (tx) =>
    requestToPromise<WebEnclaveAnchorRecord | undefined>(
      tx.objectStore(ANCHOR_STORE).get(ANCHOR_ID),
    ),
  );
}

async function readSecret(key: string): Promise<WebEnclaveSecretRecord | undefined> {
  return runTransaction([SECRET_STORE], 'readonly', (tx) =>
    requestToPromise<WebEnclaveSecretRecord | undefined>(
      tx.objectStore(SECRET_STORE).get(key),
    ),
  );
}

function revisionMarker(anchor: WebEnclaveAnchorRecord, key: string) {
  return anchor.revisions?.find(entry => entry.key === key);
}

function assertRevision(anchor: WebEnclaveAnchorRecord, key: string, record: WebEnclaveSecretRecord | undefined): void {
  const marker = revisionMarker(anchor, key);
  if (marker && (marker.deleted ? !!record : !record || record.revision !== marker.revision)) {
    throw new WebAegisEnclaveIntegrityError(key);
  }
}

async function readState(key: string) {
  return runTransaction([ANCHOR_STORE, SECRET_STORE], 'readonly', async tx => {
    const [anchor, record] = await Promise.all([
      requestToPromise<WebEnclaveAnchorRecord | undefined>(tx.objectStore(ANCHOR_STORE).get(ANCHOR_ID)),
      requestToPromise<WebEnclaveSecretRecord | undefined>(tx.objectStore(SECRET_STORE).get(key)),
    ]);
    if (anchor) assertRevision(anchor, key, record);
    return { anchor, record };
  });
}

// Commit the high-water mark and record atomically. This protects record-only
// rollback, not restoration of the entire origin storage including the anchor.
async function commitRevision(key: string, expected: WebEnclaveSecretRecord | undefined,
  expectedRevision: number, record: WebEnclaveSecretRecord | undefined): Promise<void> {
  await runTransaction([ANCHOR_STORE, SECRET_STORE], 'readwrite', async tx => {
    const anchors = tx.objectStore(ANCHOR_STORE);
    const secrets = tx.objectStore(SECRET_STORE);
    const [anchor, current] = await Promise.all([
      requestToPromise<WebEnclaveAnchorRecord | undefined>(anchors.get(ANCHOR_ID)),
      requestToPromise<WebEnclaveSecretRecord | undefined>(secrets.get(key)),
    ]);
    if (!anchor) throw new WebAegisEnclaveAnchorMissingError();
    assertRevision(anchor, key, current);
    const high = revisionMarker(anchor, key)?.revision ?? current?.revision ?? 0;
    if (high !== expectedRevision || current?.revision !== expected?.revision) {
      throw new WebAegisEnclaveIntegrityError(key);
    }
    const revision = record?.revision ?? high + 1;
    if (!Number.isSafeInteger(revision) || revision <= high) throw new WebAegisEnclaveIntegrityError(key);
    const revisions = (anchor.revisions ?? []).filter(entry => entry.key !== key);
    revisions.push({ key, revision, deleted: !record });
    await Promise.all([
      requestToPromise(anchors.put({ ...anchor, revisions })),
      requestToPromise(record ? secrets.put(record) : secrets.delete(key)),
    ]);
  });
}

async function hasAnySecret(): Promise<boolean> {
  const count = await runTransaction([SECRET_STORE], 'readonly', (tx) =>
    requestToPromise<number>(tx.objectStore(SECRET_STORE).count()),
  );
  return count > 0;
}

async function createAnchor(): Promise<WebEnclaveAnchorRecord> {
  requireBrowserPrimitives();
  const key = await hardCrypto.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  ) as CryptoKey;
  const record: WebEnclaveAnchorRecord = {
    id: ANCHOR_ID,
    key,
    createdAt: Date.now(),
  };

  try {
    await runTransaction([ANCHOR_STORE], 'readwrite', (tx) =>
      requestToPromise(tx.objectStore(ANCHOR_STORE).add(record)),
    );
    return record;
  } catch (error) {
    const name = error instanceof DOMException ? error.name : '';
    const message = error instanceof Error ? error.message : String(error ?? '');
    if (name !== 'ConstraintError' && !message.includes('ConstraintError')) throw error;
    const raced = await readAnchor();
    if (!raced) throw error;
    return raced;
  }
}

async function requireAnchorForExistingData(): Promise<WebEnclaveAnchorRecord> {
  const anchor = await readAnchor();
  if (anchor) return anchor;
  if (await hasAnySecret()) throw new WebAegisEnclaveAnchorMissingError();
  return createAnchor();
}

async function requestPersistentStorage(): Promise<boolean> {
  if (persistenceRequest) return persistenceRequest;
  persistenceRequest = (async () => {
    try {
      const storage = globalThis.navigator?.storage;
      if (!storage?.persist) return false;
      if (storage.persisted && await storage.persisted()) return true;
      return await storage.persist();
    } catch {
      return false;
    }
  })();
  return persistenceRequest;
}

export async function webAegisEnclaveGet(key: string): Promise<string | null> {
  requireBrowserPrimitives();
  const { anchor, record } = await readState(key);
  if (!record) return null;
  if (record.version !== FORMAT_VERSION || !Number.isSafeInteger(record.revision) || record.revision < 1) {
    throw new WebAegisEnclaveIntegrityError(key);
  }

  if (!anchor) throw new WebAegisEnclaveAnchorMissingError();

  const decryptWithAad = async (additionalData: Uint8Array): Promise<string> => {
    const plaintext = await hardCrypto.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(record.iv),
        additionalData,
        tagLength: 128,
      },
      anchor.key,
      record.ciphertext,
    );
    try {
      return new hardGlobals.TextDecoder().decode(plaintext);
    } finally {
      new Uint8Array(plaintext).fill(0);
    }
  };

  try {
    return await decryptWithAad(buildAad(key, record.revision));
  } catch (error) {
    // One-time forward migration for records sealed before logical PROD/DEV
    // identities replaced the physical window.location.origin binding.
    try {
      const legacyValue = await decryptWithAad(buildLegacyAad(key, record.revision));
      await webAegisEnclaveSet(key, legacyValue);
      return legacyValue;
    } catch {
      throw new WebAegisEnclaveIntegrityError(key, error);
    }
  }
}

export async function webAegisEnclaveSet(key: string, value: string): Promise<void> {
  requireBrowserPrimitives();
  void requestPersistentStorage();

  await withCrossContextWriteLock(async () => {
    requireBrowserPrimitives();
    await requireAnchorForExistingData();
    const { anchor, record: current } = await readState(key);
    if (!anchor) throw new WebAegisEnclaveAnchorMissingError();
    const high = revisionMarker(anchor, key)?.revision ?? current?.revision ?? 0;
    const revision = high + 1;
    const iv = hardCrypto.getRandomValues(new Uint8Array(12));
    const plaintext = new hardGlobals.TextEncoder().encode(value);
    const ciphertext = await hardCrypto.encrypt(
      {
        name: 'AES-GCM',
        iv,
        additionalData: buildAad(key, revision),
        tagLength: 128,
      },
      anchor.key,
      plaintext,
    ).finally(() => plaintext.fill(0));
    const now = Date.now();
    const record: WebEnclaveSecretRecord = {
      id: key,
      version: FORMAT_VERSION,
      revision,
      iv: iv.buffer.slice(iv.byteOffset, iv.byteOffset + iv.byteLength),
      ciphertext,
      createdAt: current?.createdAt ?? now,
      updatedAt: now,
    };

    await commitRevision(key, current, high, record);

    const readback = await webAegisEnclaveGet(key);
    if (readback !== value) throw new WebAegisEnclaveIntegrityError(key);
  });
}

export async function webAegisEnclaveRemove(key: string): Promise<void> {
  requireBrowserPrimitives();
  await withCrossContextWriteLock(async () => {
    requireBrowserPrimitives();
    const { anchor, record } = await readState(key);
    if (!record) return;
    if (!anchor) throw new WebAegisEnclaveAnchorMissingError();
    await commitRevision(key, record, revisionMarker(anchor, key)?.revision ?? record.revision, undefined);
    if (await readSecret(key)) throw new WebAegisEnclaveIntegrityError(key);
  });
}

export async function verifyWebAegisEnclaveHealth(): Promise<WebAegisEnclaveHealth> {
  try {
    requireBrowserPrimitives();
    const value = `probe-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    await webAegisEnclaveSet(PROBE_KEY, value);
    const roundTripOk = await webAegisEnclaveGet(PROBE_KEY) === value;
    await webAegisEnclaveRemove(PROBE_KEY);

    let persistentStorage: boolean | null = null;
    try {
      persistentStorage = globalThis.navigator?.storage?.persisted
        ? await globalThis.navigator.storage.persisted()
        : null;
    } catch {
      persistentStorage = null;
    }

    return {
      available: true,
      roundTripOk,
      anchorPresent: Boolean(await readAnchor()),
      persistentStorage,
      persistenceRequested: Boolean(persistenceRequest),
      warning: roundTripOk ? null : 'web enclave round-trip mismatch',
    };
  } catch (error) {
    return {
      available: false,
      roundTripOk: false,
      anchorPresent: false,
      persistentStorage: null,
      persistenceRequested: Boolean(persistenceRequest),
      warning: error instanceof Error ? error.message : String(error),
    };
  }
}
