import * as SQLite from 'expo-sqlite';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('cinema.db').then(async (db) => {
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS ingressos_locais (
          localId TEXT PRIMARY KEY NOT NULL,
          pedidoId INTEGER,
          filmeTitulo TEXT NOT NULL,
          sessaoId INTEGER NOT NULL,
          horario TEXT NOT NULL,
          sala TEXT NOT NULL,
          assentos TEXT NOT NULL,
          lanches TEXT NOT NULL,
          valorTotal REAL NOT NULL,
          dataCompra TEXT NOT NULL,
          payload TEXT NOT NULL,
          sincronizado INTEGER NOT NULL DEFAULT 0
        );
      `);
      return db;
    });
  }
  return dbPromise;
}
