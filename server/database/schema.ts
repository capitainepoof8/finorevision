import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Les colonnes *_en (nullables) contiennent la traduction anglaise ; si elles sont vides, l'API renvoie le français.

export const chapitres = sqliteTable('chapitres', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  numero: integer('numero').notNull().unique(),
  titre: text('titre').notNull(),
  description: text('description').notNull(),
  titreEn: text('titre_en'),
  descriptionEn: text('description_en')
})

export const fiches = sqliteTable('fiches', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  chapitreId: integer('chapitre_id').notNull().references(() => chapitres.id, { onDelete: 'cascade' }),
  titre: text('titre').notNull(),
  contenu: text('contenu').notNull(),
  ordre: integer('ordre').notNull(),
  titreEn: text('titre_en'),
  contenuEn: text('contenu_en')
})

export const flashcards = sqliteTable('flashcards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  chapitreId: integer('chapitre_id').notNull().references(() => chapitres.id, { onDelete: 'cascade' }),
  question: text('question').notNull(),
  reponse: text('reponse').notNull(),
  statut: text('statut', { enum: ['nouvelle', 'je_sais', 'a_revoir'] }).notNull().default('nouvelle'),
  questionEn: text('question_en'),
  reponseEn: text('reponse_en')
})

export const questions = sqliteTable('questions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  chapitreId: integer('chapitre_id').notNull().references(() => chapitres.id, { onDelete: 'cascade' }),
  enonce: text('enonce').notNull(),
  explication: text('explication').notNull(),
  ordre: integer('ordre').notNull(),
  enonceEn: text('enonce_en'),
  explicationEn: text('explication_en')
})

export const reponses = sqliteTable('reponses', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  texte: text('texte').notNull(),
  estCorrecte: integer('est_correcte', { mode: 'boolean' }).notNull(),
  texteEn: text('texte_en')
})

export const resultats = sqliteTable('resultats', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  chapitreId: integer('chapitre_id').references(() => chapitres.id, { onDelete: 'set null' }),
  type: text('type', { enum: ['quiz', 'revision_rapide'] }).notNull(),
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  creeLe: text('cree_le').notNull()
})

export const casPratiques = sqliteTable('cas_pratiques', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  titre: text('titre').notNull(),
  type: text('type').notNull(),
  source: text('source').notNull(),
  contexte: text('contexte').notNull(),
  // Tableau JSON : [{ titre, contenu }]
  annexes: text('annexes').notNull(),
  ordre: integer('ordre').notNull(),
  titreEn: text('titre_en'),
  sourceEn: text('source_en'),
  contexteEn: text('contexte_en'),
  // Tableau JSON : [{ titre, contenu }]
  annexesEn: text('annexes_en')
})

export const questionsCas = sqliteTable('questions_cas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  casPratiqueId: integer('cas_pratique_id').notNull().references(() => casPratiques.id, { onDelete: 'cascade' }),
  partieTitre: text('partie_titre').notNull(),
  partiePoints: real('partie_points'),
  partieContexte: text('partie_contexte'),
  partieOrdre: integer('partie_ordre').notNull(),
  numero: text('numero').notNull(),
  enonce: text('enonce').notNull(),
  points: real('points'),
  corrige: text('corrige').notNull(),
  // Tableau JSON de numéros de chapitres
  chapitres: text('chapitres').notNull(),
  reponsePersonnelle: text('reponse_personnelle'),
  ordre: integer('ordre').notNull(),
  partieTitreEn: text('partie_titre_en'),
  partieContexteEn: text('partie_contexte_en'),
  enonceEn: text('enonce_en'),
  corrigeEn: text('corrige_en')
})
