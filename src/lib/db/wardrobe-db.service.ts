import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "wardrobe.db";
const DATABASE_VERSION = 1;

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

const migrateDatabase = async (db: SQLite.SQLiteDatabase) => {
  await db.execAsync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

  const versionRow = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY NOT NULL,
        applied_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS garments (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        subcategory TEXT NOT NULL,
        colors TEXT NOT NULL,
        pattern TEXT,
        material TEXT,
        brand TEXT,
        styles TEXT NOT NULL,
        seasons TEXT NOT NULL,
        occasions TEXT NOT NULL,
        fit TEXT,
        formality INTEGER,
        favorite INTEGER NOT NULL DEFAULT 0,
        wear_count INTEGER NOT NULL DEFAULT 0,
        notes TEXT,
        original_image_uri TEXT,
        catalog_image_uri TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS garment_images (
        id TEXT PRIMARY KEY NOT NULL,
        garment_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        uri TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (garment_id) REFERENCES garments(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS outfits (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        preview_uri TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS outfit_items (
        id TEXT PRIMARY KEY NOT NULL,
        outfit_id TEXT NOT NULL,
        garment_id TEXT NOT NULL,
        x REAL NOT NULL,
        y REAL NOT NULL,
        scale REAL NOT NULL,
        rotation REAL NOT NULL,
        z_index INTEGER NOT NULL,
        FOREIGN KEY (outfit_id) REFERENCES outfits(id) ON DELETE CASCADE,
        FOREIGN KEY (garment_id) REFERENCES garments(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS wear_events (
        id TEXT PRIMARY KEY NOT NULL,
        garment_id TEXT NOT NULL,
        worn_at TEXT NOT NULL,
        FOREIGN KEY (garment_id) REFERENCES garments(id) ON DELETE CASCADE
      );
    `);

    await db.runAsync("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)", DATABASE_VERSION, new Date().toISOString());
    await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
  });
};

export const getWardrobeDatabase = async () => {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await migrateDatabase(db);
      return db;
    })();
  }

  return databasePromise;
};

export const resetWardrobeDatabase = async () => {
  const db = await getWardrobeDatabase();
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM wear_events;
      DELETE FROM outfit_items;
      DELETE FROM outfits;
      DELETE FROM garment_images;
      DELETE FROM garments;
    `);
  });
};
