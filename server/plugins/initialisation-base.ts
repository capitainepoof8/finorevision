const CREATION_TABLES = `
CREATE TABLE IF NOT EXISTS chapitres (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero INTEGER NOT NULL UNIQUE,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  titre_en TEXT,
  description_en TEXT
);
CREATE TABLE IF NOT EXISTS fiches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapitre_id INTEGER NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  titre TEXT NOT NULL,
  contenu TEXT NOT NULL,
  ordre INTEGER NOT NULL,
  titre_en TEXT,
  contenu_en TEXT
);
CREATE TABLE IF NOT EXISTS flashcards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapitre_id INTEGER NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  reponse TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'nouvelle',
  question_en TEXT,
  reponse_en TEXT
);
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapitre_id INTEGER NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  enonce TEXT NOT NULL,
  explication TEXT NOT NULL,
  ordre INTEGER NOT NULL,
  enonce_en TEXT,
  explication_en TEXT
);
CREATE TABLE IF NOT EXISTS reponses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  texte TEXT NOT NULL,
  est_correcte INTEGER NOT NULL,
  texte_en TEXT
);
CREATE TABLE IF NOT EXISTS resultats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapitre_id INTEGER REFERENCES chapitres(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  cree_le TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cas_pratiques (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  titre TEXT NOT NULL,
  type TEXT NOT NULL,
  source TEXT NOT NULL,
  contexte TEXT NOT NULL,
  annexes TEXT NOT NULL,
  ordre INTEGER NOT NULL,
  titre_en TEXT,
  source_en TEXT,
  contexte_en TEXT,
  annexes_en TEXT
);
CREATE TABLE IF NOT EXISTS questions_cas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cas_pratique_id INTEGER NOT NULL REFERENCES cas_pratiques(id) ON DELETE CASCADE,
  partie_titre TEXT NOT NULL,
  partie_points REAL,
  partie_contexte TEXT,
  partie_ordre INTEGER NOT NULL,
  numero TEXT NOT NULL,
  enonce TEXT NOT NULL,
  points REAL,
  corrige TEXT NOT NULL,
  chapitres TEXT NOT NULL,
  reponse_personnelle TEXT,
  ordre INTEGER NOT NULL,
  partie_titre_en TEXT,
  partie_contexte_en TEXT,
  enonce_en TEXT,
  corrige_en TEXT
);
`

// Colonnes anglaises ajoutées après la première version : à créer dans les bases déjà existantes.
const COLONNES_ANGLAISES: Record<string, string[]> = {
  chapitres: ['titre_en', 'description_en'],
  fiches: ['titre_en', 'contenu_en'],
  flashcards: ['question_en', 'reponse_en'],
  questions: ['enonce_en', 'explication_en'],
  reponses: ['texte_en'],
  cas_pratiques: ['titre_en', 'source_en', 'contexte_en', 'annexes_en'],
  questions_cas: ['partie_titre_en', 'partie_contexte_en', 'enonce_en', 'corrige_en']
}

/** Ajoute les colonnes manquantes (ALTER TABLE) sans toucher aux données existantes. */
function migrerColonnes() {
  const sqlite = utiliserSqlite()
  for (const [table, colonnes] of Object.entries(COLONNES_ANGLAISES)) {
    const existantes = new Set(
      (sqlite.pragma(`table_info(${table})`) as { name: string }[]).map(colonne => colonne.name)
    )
    for (const colonne of colonnes) {
      if (!existantes.has(colonne)) {
        sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${colonne} TEXT`)
        console.info(`[base] Colonne ajoutée : ${table}.${colonne}`)
      }
    }
  }
}

export default defineNitroPlugin(async () => {
  utiliserSqlite().exec(CREATION_TABLES)
  migrerColonnes()
  await synchroniserContenu()
})
