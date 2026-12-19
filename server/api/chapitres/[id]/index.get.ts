import { asc, eq } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  const langue = lireLangue(event)
  const base = utiliserBase()

  const chapitre = Number.isInteger(id)
    ? base.select().from(schema.chapitres).where(eq(schema.chapitres.id, id)).get()
    : undefined
  if (!chapitre) {
    throw createError({ statusCode: 404, statusMessage: 'Chapitre introuvable' })
  }

  const fiches = base
    .select()
    .from(schema.fiches)
    .where(eq(schema.fiches.chapitreId, id))
    .orderBy(asc(schema.fiches.ordre))
    .all()
  const flashcards = base
    .select()
    .from(schema.flashcards)
    .where(eq(schema.flashcards.chapitreId, id))
    .orderBy(asc(schema.flashcards.id))
    .all()

  return {
    id: chapitre.id,
    numero: chapitre.numero,
    titre: traduire(chapitre.titre, chapitre.titreEn, langue),
    description: traduire(chapitre.description, chapitre.descriptionEn, langue),
    fiches: fiches.map(f => ({
      id: f.id,
      titre: traduire(f.titre, f.titreEn, langue),
      contenu: traduire(f.contenu, f.contenuEn, langue),
      ordre: f.ordre
    })),
    flashcards: flashcards.map(f => ({
      id: f.id,
      question: traduire(f.question, f.questionEn, langue),
      reponse: traduire(f.reponse, f.reponseEn, langue),
      statut: f.statut
    }))
  }
})
