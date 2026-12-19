import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from '../database/schema'

export { schema }

let sqlite: Database.Database | null = null
let base: ReturnType<typeof creerBase> | null = null

function creerBase(connexion: Database.Database) {
  return drizzle(connexion, { schema })
}

/** Connexion SQLite brute (utilisée pour créer les tables). */
export function utiliserSqlite(): Database.Database {
  if (!sqlite) {
    const chemin = resolve(process.env.CHEMIN_BASE || '.data/revision.sqlite')
    mkdirSync(dirname(chemin), { recursive: true })
    sqlite = new Database(chemin)
    sqlite.pragma('foreign_keys = ON')
    sqlite.pragma('journal_mode = WAL')
  }
  return sqlite
}

/** Instance Drizzle (singleton). */
export function utiliserBase() {
  if (!base) base = creerBase(utiliserSqlite())
  return base
}
