<script setup lang="ts">
import type { Chapitre, Quiz } from '~/types'

const route = useRoute()
const api = useApi()
const { langue, t } = useLangue()

const id = computed(() => Number(route.params.id))

const onglets = computed(() => [
  { label: t('chapitre.onglet_fiche'), value: 'fiche', icon: 'i-lucide-book-open' },
  { label: t('chapitre.onglet_flashcards'), value: 'flashcards', icon: 'i-lucide-layers' },
  { label: t('chapitre.onglet_quiz'), value: 'quiz', icon: 'i-lucide-circle-help' }
])
const ongletActif = ref('fiche')

const { data: chapitre, status, error, refresh } = await useAsyncData<Chapitre>(
  () => `chapitre-${id.value}-${langue.value}`,
  () => api.recupererChapitre(id.value),
  { watch: [id, langue] }
)

const enChargement = computed(() => status.value === 'pending')
const introuvable = computed(() => error.value?.statusCode === 404)

const quiz = ref<Quiz | null>(null)
const quizEnChargement = ref(false)
const quizErreur = ref(false)

async function chargerQuiz() {
  quizEnChargement.value = true
  quizErreur.value = false
  try {
    quiz.value = await api.recupererQuiz(id.value)
  } catch {
    quizErreur.value = true
  } finally {
    quizEnChargement.value = false
  }
}

// Chargement du quiz au premier affichage de l'onglet.
watch(ongletActif, (valeur) => {
  if (valeur === 'quiz' && !quiz.value && !quizEnChargement.value) chargerQuiz()
})

// Changement de chapitre : on repart de zéro.
watch(id, () => {
  quiz.value = null
  ongletActif.value = 'fiche'
})

// Changement de langue : le quiz déjà chargé est rechargé dans la nouvelle langue.
watch(langue, () => {
  if (quiz.value) chargerQuiz()
})

useHead(() => ({
  title: chapitre.value
    ? t('chapitre.entete', { numero: chapitre.value.numero, titre: chapitre.value.titre })
    : t('chapitre.titre_onglet')
}))
</script>

<template>
  <div class="space-y-6">
    <UButton to="/" variant="link" color="neutral" icon="i-lucide-arrow-left" class="px-0">
      {{ t('commun.retour_chapitres') }}
    </UButton>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="introuvable ? t('chapitre.introuvable_titre') : t('erreur.api_titre')"
      :description="introuvable ? t('chapitre.introuvable_description') : t('erreur.api_description')"
    >
      <template v-if="!introuvable" #actions>
        <UButton size="sm" color="error" variant="outline" @click="refresh()">
          {{ t('commun.reessayer') }}
        </UButton>
      </template>
    </UAlert>

    <div v-else-if="enChargement || !chapitre" class="space-y-4" aria-busy="true">
      <USkeleton class="h-8 w-2/3" />
      <USkeleton class="h-4 w-full" />
      <USkeleton class="h-64 w-full" />
    </div>

    <template v-else>
      <header class="space-y-2">
        <h1 class="text-2xl font-bold sm:text-3xl">
          {{ t('chapitre.entete', { numero: chapitre.numero, titre: chapitre.titre }) }}
        </h1>
        <p class="text-muted">{{ chapitre.description }}</p>
      </header>

      <UTabs v-model="ongletActif" :items="onglets" :content="false" class="w-full" />

      <OngletFiche v-if="ongletActif === 'fiche'" :fiches="chapitre.fiches" />

      <PaquetFlashcards v-else-if="ongletActif === 'flashcards'" :flashcards="chapitre.flashcards" />

      <div v-else-if="ongletActif === 'quiz'">
        <UAlert
          v-if="quizErreur"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="t('erreur.api_titre')"
          :description="t('chapitre.quiz_erreur')"
        >
          <template #actions>
            <UButton size="sm" color="error" variant="outline" @click="chargerQuiz">
              {{ t('commun.reessayer') }}
            </UButton>
          </template>
        </UAlert>

        <div v-else-if="quizEnChargement || !quiz" class="space-y-4" aria-busy="true">
          <USkeleton class="h-6 w-1/2" />
          <USkeleton class="h-48 w-full" />
        </div>

        <QuizInteractif
          v-else
          :questions="quiz.questions"
          :chapitre-id="chapitre.id"
          type="quiz"
          @recommencer="chargerQuiz"
        />
      </div>
    </template>
  </div>
</template>
