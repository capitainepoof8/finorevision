function melanger<T>(liste: T[]): T[] {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j]!, copie[i]!]
  }
  return copie
}

export default defineEventHandler((event) => {
  const langue = lireLangue(event)
  const demande = Number.parseInt(String(getQuery(event).nombre ?? '10'), 10)
  const nombre = Math.min(50, Math.max(1, Number.isNaN(demande) ? 10 : demande))

  const base = utiliserBase()
  const questions = base.select().from(schema.questions).all()
  const chapitres = base.select().from(schema.chapitres).all()
  const reponses = base.select().from(schema.reponses).all()

  const titres = new Map(chapitres.map(c => [c.id, traduire(c.titre, c.titreEn, langue)]))

  return {
    questions: melanger(questions)
      .slice(0, nombre)
      .map(q => ({
        id: q.id,
        chapitreId: q.chapitreId,
        chapitreTitre: titres.get(q.chapitreId) ?? '',
        enonce: traduire(q.enonce, q.enonceEn, langue),
        explication: traduire(q.explication, q.explicationEn, langue),
        reponses: melanger(reponses.filter(r => r.questionId === q.id)).map(r => ({
          id: r.id,
          texte: traduire(r.texte, r.texteEn, langue),
          estCorrecte: r.estCorrecte
        }))
      }))
  }
})
