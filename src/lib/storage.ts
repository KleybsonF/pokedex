import type {
  CollectionRecord,
  PokedexCatalog,
  PokedexDefinitionsPayload,
  PokemonMovesRecord,
  PokemonRichDetail,
} from "@/types/pokemon";

const DB_NAME = "pokedex_tracker_db";
const DB_VERSION = 2;
const STORE_COLLECTION = "collection";
const STORE_CATALOG = "catalog";
const STORE_DETAILS = "details";
const STORE_MOVES = "moves";

const COLLECTION_LS_KEY = "pokedex_collection_v1";
const COLLECTION_SCHEMA_VERSION = 1;
const CATALOG_CACHE_KEY = "national_catalog_v1";
const POKEDEXES_CACHE_KEY = "regional_pokedexes_v1";
const SELECTED_DEX_LS_KEY = "pokedex_selected_dex_v1";
const FILTER_BY_DEX_LS_KEY = "pokedex_filter_by_dex_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function openDB(): Promise<IDBDatabase | null> {
  if (!isBrowser() || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_COLLECTION)) {
          db.createObjectStore(STORE_COLLECTION, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(STORE_CATALOG)) {
          db.createObjectStore(STORE_CATALOG, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(STORE_DETAILS)) {
          db.createObjectStore(STORE_DETAILS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_MOVES)) {
          db.createObjectStore(STORE_MOVES, { keyPath: "pokemonId" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function sanitizeOwnedIds(ids: unknown): number[] {
  if (!Array.isArray(ids)) return [];
  const unique = new Set<number>();
  for (const item of ids) {
    if (typeof item === "number" && Number.isInteger(item) && item > 0) {
      unique.add(item);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

/**
 * Synchronous read from localStorage for instant initial hydration without flicker.
 */
export function readCollectionFromLocalStorage(): CollectionRecord | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(COLLECTION_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CollectionRecord>;
    if (!parsed || !Array.isArray(parsed.ownedIds)) return null;
    return {
      schemaVersion: parsed.schemaVersion || COLLECTION_SCHEMA_VERSION,
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
      ownedIds: sanitizeOwnedIds(parsed.ownedIds),
    };
  } catch {
    return null;
  }
}

/**
 * Reads collection from IndexedDB and reconciles with LocalStorage,
 * ensuring progress survives updates and browser restarts.
 */
export async function loadCollection(): Promise<CollectionRecord> {
  const lsRecord = readCollectionFromLocalStorage();
  const db = await openDB();

  let idbRecord: CollectionRecord | null = null;
  if (db) {
    idbRecord = await new Promise<CollectionRecord | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_COLLECTION, "readonly");
        const store = tx.objectStore(STORE_COLLECTION);
        const req = store.get("primary");
        req.onsuccess = () => {
          const result = req.result;
          if (result && Array.isArray(result.ownedIds)) {
            resolve({
              schemaVersion: result.schemaVersion || COLLECTION_SCHEMA_VERSION,
              updatedAt: result.updatedAt || new Date().toISOString(),
              ownedIds: sanitizeOwnedIds(result.ownedIds),
            });
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  if (lsRecord && idbRecord) {
    const lsTime = Date.parse(lsRecord.updatedAt) || 0;
    const idbTime = Date.parse(idbRecord.updatedAt) || 0;
    return idbTime > lsTime ? idbRecord : lsRecord;
  }

  if (idbRecord) {
    // Backfill localStorage mirror
    writeLocalStorageMirror(idbRecord);
    return idbRecord;
  }

  if (lsRecord) {
    // Backfill IndexedDB store
    void saveCollection(lsRecord.ownedIds);
    return lsRecord;
  }

  return {
    schemaVersion: COLLECTION_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    ownedIds: [],
  };
}

function writeLocalStorageMirror(record: CollectionRecord): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(COLLECTION_LS_KEY, JSON.stringify(record));
  } catch {
    // Ignore quota errors if storage is restricted; IndexedDB remains primary
  }
}

/**
 * Atomically saves owned IDs to both LocalStorage (sync) and IndexedDB (async durable).
 */
export async function saveCollection(
  ownedIds: Iterable<number>
): Promise<CollectionRecord> {
  const cleanIds = sanitizeOwnedIds(Array.from(ownedIds));
  const record: CollectionRecord = {
    schemaVersion: COLLECTION_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    ownedIds: cleanIds,
  };

  writeLocalStorageMirror(record);

  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_COLLECTION, "readwrite");
        const store = tx.objectStore(STORE_COLLECTION);
        store.put({ key: "primary", ...record });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  return record;
}

/**
 * Caches the static Pokédex catalog in IndexedDB to eliminate repeated parsing/fetching.
 */
export async function readCachedCatalog(): Promise<PokedexCatalog | null> {
  const db = await openDB();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CATALOG, "readonly");
      const store = tx.objectStore(STORE_CATALOG);
      const req = store.get(CATALOG_CACHE_KEY);
      req.onsuccess = () => {
        const result = req.result;
        if (result?.data?.pokemon?.length) {
          resolve(result.data as PokedexCatalog);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeCachedCatalog(
  catalog: PokedexCatalog
): Promise<void> {
  const db = await openDB();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_CATALOG, "readwrite");
      const store = tx.objectStore(STORE_CATALOG);
      store.put({
        key: CATALOG_CACHE_KEY,
        cachedAt: new Date().toISOString(),
        data: catalog,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Reads & writes on-demand PokéAPI rich detail responses in IndexedDB.
 */
export async function readCachedDetail(
  pokemonId: number
): Promise<PokemonRichDetail | null> {
  const db = await openDB();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_DETAILS, "readonly");
      const store = tx.objectStore(STORE_DETAILS);
      const req = store.get(pokemonId);
      req.onsuccess = () => {
        resolve((req.result as PokemonRichDetail | undefined) ?? null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeCachedDetail(
  detail: PokemonRichDetail
): Promise<void> {
  const db = await openDB();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_DETAILS, "readwrite");
      const store = tx.objectStore(STORE_DETAILS);
      store.put(detail);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Caches official regional & national Pokédex definitions in IndexedDB.
 */
export async function readCachedPokedexes(): Promise<PokedexDefinitionsPayload | null> {
  const db = await openDB();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CATALOG, "readonly");
      const store = tx.objectStore(STORE_CATALOG);
      const req = store.get(POKEDEXES_CACHE_KEY);
      req.onsuccess = () => {
        const result = req.result;
        if (result?.data?.pokedexes?.length) {
          resolve(result.data as PokedexDefinitionsPayload);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeCachedPokedexes(
  payload: PokedexDefinitionsPayload
): Promise<void> {
  const db = await openDB();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_CATALOG, "readwrite");
      const store = tx.objectStore(STORE_CATALOG);
      store.put({
        key: POKEDEXES_CACHE_KEY,
        cachedAt: new Date().toISOString(),
        data: payload,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Reads & writes per-Pokémon move datasets in IndexedDB so moves are fetched at most once.
 */
export async function readCachedMoves(
  pokemonId: number
): Promise<PokemonMovesRecord | null> {
  const db = await openDB();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_MOVES, "readonly");
      const store = tx.objectStore(STORE_MOVES);
      const req = store.get(pokemonId);
      req.onsuccess = () => {
        resolve((req.result as PokemonMovesRecord | undefined) ?? null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeCachedMoves(
  record: PokemonMovesRecord
): Promise<void> {
  const db = await openDB();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_MOVES, "readwrite");
      const store = tx.objectStore(STORE_MOVES);
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * User preferences for active reference Pokédex (persisted in localStorage).
 */
export function readSelectedDexPreference(): string {
  if (!isBrowser()) return "national";
  try {
    return window.localStorage.getItem(SELECTED_DEX_LS_KEY) || "national";
  } catch {
    return "national";
  }
}

export function writeSelectedDexPreference(dexId: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(SELECTED_DEX_LS_KEY, dexId);
  } catch {
    // Ignore storage quota errors
  }
}

export function readFilterByDexPreference(): boolean {
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem(FILTER_BY_DEX_LS_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeFilterByDexPreference(enabled: boolean): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(FILTER_BY_DEX_LS_KEY, String(enabled));
  } catch {
    // Ignore storage quota errors
  }
}
