import { eq } from 'drizzle-orm'

const STATUTS = ['nouvelle', 'je_sais', 'a_revoir'] as const

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const corps = await readBody<{ statut?: unknown }>(event)
  const statut = corps?.statut

  if (!STATUTS.includes(statut as (typeof STATUTS)[number])) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Le statut doit être « nouvelle », « je_sais » ou « a_revoir »'
    })
  }

  const base = utiliserBase()
  const existante = Number.isInteger(id)
    ? base.select().from(schema.flashcards).where(eq(schema.flashcards.id, id)).get()
    : undefined
  if (!existante) {
    throw createError({ statusCode: 404, statusMessage: 'Flashcard introuvable' })
  }

  const flashcard = base
    .update(schema.flashcards)
    .set({ statut: statut as (typeof STATUTS)[number] })
    .where(eq(schema.flashcards.id, id))
    .returning()
    .get()

  return {
    id: flashcard.id,
    question: flashcard.question,
    reponse: flashcard.reponse,
    statut: flashcard.statut
  }
})
