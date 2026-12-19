import type {
  CasPratique,
  Chapitre,
  Flashcard,
  NouveauResultat,
  Question,
  Quiz,
  ResumeCasPratique,
  ResumeChapitre,
  StatutFlashcard
} from '~/types'

export function useApi() {
  // Même origine : les routes serveur Nitro sont sous /api.
  const baseURL = '/api'
  const { langue } = useLangue()

  // Mode statique (GitHub Pages) : données lues dans les JSON, progression dans le navigateur.
  const statique = useRuntimeConfig().public.modeStatique
    ? creerApiStatique(() => langue.value)
    : null

  return {
    listerChapitres: () =>
      statique
        ? statique.listerChapitres()
        : $fetch<ResumeChapitre[]>('/chapitres', { baseURL, query: { langue: langue.value } }),

    recupererChapitre: (id: number | string) =>
      statique
        ? statique.recupererChapitre(id)
        : $fetch<Chapitre>(`/chapitres/${id}`, { baseURL, query: { langue: langue.value } }),

    recupererQuiz: (id: number | string) =>
      statique
        ? statique.recupererQuiz(id)
        : $fetch<Quiz>(`/chapitres/${id}/quiz`, { baseURL, query: { langue: langue.value } }),

    recupererRevisionRapide: (nombre = 10) =>
      statique
        ? statique.recupererRevisionRapide(nombre)
        : $fetch<{ questions: Question[] }>('/revision-rapide', {
            baseURL,
            query: { nombre, langue: langue.value }
          }),

    enregistrerResultat: (resultat: NouveauResultat) =>
      statique
        ? statique.enregistrerResultat(resultat)
        : $fetch('/resultats', { baseURL, method: 'POST', body: resultat }),

    changerStatutFlashcard: (id: number, statut: StatutFlashcard) =>
      statique
        ? statique.changerStatutFlashcard(id, statut)
        : $fetch<Flashcard>(`/flashcards/${id}`, { baseURL, method: 'PATCH', body: { statut } }),

    listerCasPratiques: () =>
      statique
        ? statique.listerCasPratiques()
        : $fetch<ResumeCasPratique[]>('/cas-pratiques', { baseURL, query: { langue: langue.value } }),

    recupererCasPratique: (id: number | string) =>
      statique
        ? statique.recupererCasPratique(id)
        : $fetch<CasPratique>(`/cas-pratiques/${id}`, { baseURL, query: { langue: langue.value } }),

    enregistrerReponseCas: (id: number, reponsePersonnelle: string) =>
      statique
        ? statique.enregistrerReponseCas(id, reponsePersonnelle)
        : $fetch<{ id: number, reponsePersonnelle: string }>(`/questions-cas/${id}`, {
            baseURL,
            method: 'PATCH',
            body: { reponsePersonnelle }
          })
  }
}
