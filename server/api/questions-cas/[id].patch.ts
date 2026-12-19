import { eq } from 'drizzle-orm'

const LONGUEUR_MAX = 20000

/** Enregistre ou efface (chaîne vide ou blanche → null) la réponse personnelle à une question. */
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiant invalide' })
  }

  const corps = await readBody<{ reponsePersonnelle?: unknown }>(event)
  const saisie = corps?.reponsePersonnelle
  if (typeof saisie !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'reponsePersonnelle doit être une chaîne' })
  }
  if (saisie.length > LONGUEUR_MAX) {
    throw createError({
      statusCode: 400,
      statusMessage: `reponsePersonnelle ne doit pas dépasser ${LONGUEUR_MAX} caractères`
    })
  }

  const base = utiliserBase()
  const existante = base
    .select({ id: schema.questionsCas.id })
    .from(schema.questionsCas)
    .where(eq(schema.questionsCas.id, id))
    .get()

  if (!existante) {
    throw createError({ statusCode: 404, statusMessage: 'Question introuvable' })
  }

  const reponsePersonnelle = saisie.trim() === '' ? null : saisie

  base
    .update(schema.questionsCas)
    .set({ reponsePersonnelle })
    .where(eq(schema.questionsCas.id, id))
    .run()

  return { id, reponsePersonnelle }
})
