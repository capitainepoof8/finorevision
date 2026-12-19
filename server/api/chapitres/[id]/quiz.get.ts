import { asc, eq, inArray } from 'drizzle-orm'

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

  const questions = base
    .select()
    .from(schema.questions)
    .where(eq(schema.questions.chapitreId, id))
    .orderBy(asc(schema.questions.ordre))
    .all()
  const reponses = questions.length > 0
    ? base
        .select()
        .from(schema.reponses)
        .where(inArray(schema.reponses.questionId, questions.map(q => q.id)))
        .orderBy(asc(schema.reponses.id))
        .all()
    : []

  return {
    chapitre: { id: chapitre.id, numero: chapitre.numero, titre: traduire(chapitre.titre, chapitre.titreEn, langue) },
    questions: questions.map(q => ({
      id: q.id,
      enonce: traduire(q.enonce, q.enonceEn, langue),
      explication: traduire(q.explication, q.explicationEn, langue),
      reponses: reponses
        .filter(r => r.questionId === q.id)
        .map(r => ({ id: r.id, texte: traduire(r.texte, r.texteEn, langue), estCorrecte: r.estCorrecte }))
    }))
  }
})
