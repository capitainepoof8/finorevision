import { desc } from 'drizzle-orm'

export default defineEventHandler(() => {
  const resultats = utiliserBase()
    .select()
    .from(schema.resultats)
    .orderBy(desc(schema.resultats.id))
    .limit(20)
    .all()

  return resultats.map(r => ({
    id: r.id,
    chapitreId: r.chapitreId,
    type: r.type,
    score: r.score,
    total: r.total,
    creeLe: r.creeLe
  }))
})
