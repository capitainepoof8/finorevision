export default defineEventHandler((event) => {
  const langue = lireLangue(event)
  const base = utiliserBase()

  const chapitres = base.select().from(schema.chapitres).orderBy(schema.chapitres.numero).all()
  const flashcards = base.select({ chapitreId: schema.flashcards.chapitreId, statut: schema.flashcards.statut }).from(schema.flashcards).all()
  const questions = base.select({ chapitreId: schema.questions.chapitreId }).from(schema.questions).all()
  const resultatsQuiz = base
    .select()
    .from(schema.resultats)
    .all()
    .filter(resultat => resultat.type === 'quiz')

  return chapitres.map((chapitre) => {
    const flashcardsChapitre = flashcards.filter(f => f.chapitreId === chapitre.id)
    const nombreFlashcards = flashcardsChapitre.length
    const nombreFlashcardsSues = flashcardsChapitre.filter(f => f.statut === 'je_sais').length
    const nombreQuestions = questions.filter(q => q.chapitreId === chapitre.id).length

    const pourcentages = resultatsQuiz
      .filter(r => r.chapitreId === chapitre.id)
      .map(r => Math.round((r.score / r.total) * 100))
    const meilleurScore = pourcentages.length > 0 ? Math.max(...pourcentages) : null

    const partFlashcards = nombreFlashcards > 0 ? (nombreFlashcardsSues / nombreFlashcards) * 100 : 0
    const progression = Math.round((partFlashcards + (meilleurScore ?? 0)) / 2)

    return {
      id: chapitre.id,
      numero: chapitre.numero,
      titre: traduire(chapitre.titre, chapitre.titreEn, langue),
      description: traduire(chapitre.description, chapitre.descriptionEn, langue),
      nombreFlashcards,
      nombreFlashcardsSues,
      nombreQuestions,
      meilleurScore,
      progression
    }
  })
})
