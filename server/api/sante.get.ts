import { count } from 'drizzle-orm'

export default defineEventHandler(() => {
  const [ligne] = utiliserBase().select({ total: count() }).from(schema.chapitres).all()
  return { ok: true, chapitres: ligne?.total ?? 0 }
})
