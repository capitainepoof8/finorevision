import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const corps = await readBody<Record<string, unknown>>(event)
  const { chapitreId, type, score, total } = corps ?? {}

  const erreur = (message: string) => createError({ statusCode: 400, statusMessage: message })

  if (type !== 'quiz' && type !== 'revision_rapide') {
    throw erreur('Le type doit être « quiz » ou « revision_rapide »')
  }
  if (chapitreId !== null && !(typeof chapitreId === 'number' && Number.isInteger(chapitreId))) {
    throw erreur('chapitreId doit être un entier ou null')
  }
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 0) {
    throw erreur('Le score doit être un entier supérieur ou égal à 0')
  }
  if (typeof total !== 'number' || !Number.isInteger(total) || total < 1) {
    throw erreur('Le total doit être un entier supérieur ou égal à 1')
  }
  if (score > total) {
    throw erreur('Le score ne peut pas dépasser le total')
  }

  const base = utiliserBase()

  if (chapitreId !== null) {
    const chapitre = base.select().from(schema.chapitres).where(eq(schema.chapitres.id, chapitreId)).get()
    if (!chapitre) throw erreur('Chapitre introuvable')
  }

  const resultat = base
    .insert(schema.resultats)
    .values({ chapitreId, type, score, total, creeLe: new Date().toISOString() })
    .returning()
    .get()

  setResponseStatus(event, 201)
  return {
    id: resultat.id,
    chapitreId: resultat.chapitreId,
    type: resultat.type,
    score: resultat.score,
    total: resultat.total,
    creeLe: resultat.creeLe
  }
})
