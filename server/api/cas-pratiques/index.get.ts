import { asc } from 'drizzle-orm'

/** Liste des cas pratiques, avec le nombre de questions et de réponses personnelles. */
export default defineEventHandler((event) => {
  const langue = lireLangue(event)
  const base = utiliserBase()

  const cas = base
    .select()
    .from(schema.casPratiques)
    .orderBy(asc(schema.casPratiques.ordre))
    .all()

  const questions = base
    .select({
      casPratiqueId: schema.questionsCas.casPratiqueId,
      reponsePersonnelle: schema.questionsCas.reponsePersonnelle
    })
    .from(schema.questionsCas)
    .all()

  return cas.map((casPratique) => {
    const questionsDuCas = questions.filter((question) => question.casPratiqueId === casPratique.id)
    return {
      id: casPratique.id,
      slug: casPratique.slug,
      titre: traduire(casPratique.titre, casPratique.titreEn, langue),
      type: casPratique.type,
      source: traduire(casPratique.source, casPratique.sourceEn, langue),
      nombreQuestions: questionsDuCas.length,
      nombreRepondues: questionsDuCas.filter(
        (question) => typeof question.reponsePersonnelle === 'string' && question.reponsePersonnelle.trim() !== ''
      ).length
    }
  })
})
