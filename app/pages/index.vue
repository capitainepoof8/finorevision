<script setup lang="ts">
import type { ResumeChapitre } from '~/types'

const api = useApi()
const { langue, t } = useLangue()

const { data: chapitres, status, refresh } = await useAsyncData<ResumeChapitre[]>(
  () => `chapitres-${langue.value}`,
  () => api.listerChapitres(),
  { default: () => [], watch: [langue] }
)

const enChargement = computed(() => status.value === 'pending')
const enErreur = computed(() => status.value === 'error')

const progressionGlobale = computed(() => {
  const liste = chapitres.value ?? []
  if (liste.length === 0) return 0
  const somme = liste.reduce((total, chapitre) => total + chapitre.progression, 0)
  return Math.round(somme / liste.length)
})

function libelleQuiz(chapitre: ResumeChapitre): string {
  return chapitre.meilleurScore === null
    ? t('accueil.quiz_aucun')
    : t('accueil.quiz_meilleur', { score: chapitre.meilleurScore })
}

useHead(() => ({ title: t('site.titre') }))
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-8 px-4 py-8">
    <header class="space-y-4">
      <div class="space-y-2">
        <h1 class="text-3xl font-bold">{{ t('accueil.titre') }}</h1>
        <p class="text-muted">{{ t('accueil.sous_titre') }}</p>
      </div>

      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap gap-2">
          <UButton to="/revision-rapide" icon="i-lucide-zap" size="lg">
            {{ t('nav.revision_rapide') }}
          </UButton>
          <UButton to="/cas-pratiques" icon="i-lucide-file-text" size="lg" variant="outline">
            {{ t('nav.cas_pratiques') }}
          </UButton>
        </div>

        <div v-if="!enChargement && !enErreur" class="w-full space-y-2 sm:max-w-sm">
          <div class="flex items-center justify-between text-sm">
            <span class="font-medium">{{ t('accueil.progression_globale') }}</span>
            <span class="text-muted">{{ progressionGlobale }} %</span>
          </div>
          <UProgress :model-value="progressionGlobale" />
        </div>
      </div>
    </header>

    <UAlert
      v-if="enErreur"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('erreur.api_titre')"
      :description="t('erreur.api_description')"
    >
      <template #actions>
        <UButton size="sm" color="error" variant="outline" @click="refresh()">
          {{ t('commun.reessayer') }}
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="enChargement"
      class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      :aria-label="t('accueil.chargement')"
    >
      <USkeleton v-for="n in 3" :key="n" class="h-56 w-full rounded-lg" />
    </div>

    <p v-else-if="chapitres && chapitres.length === 0" class="text-muted">
      {{ t('accueil.vide') }}
    </p>

    <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="chapitre in chapitres"
        :key="chapitre.id"
        :to="`/chapitres/${chapitre.id}`"
        class="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <UCard class="h-full transition hover:ring-2 hover:ring-primary">
          <div class="flex h-full flex-col gap-4">
            <div class="space-y-1">
              <p class="text-sm font-medium text-primary">{{ t('accueil.chapitre', { numero: chapitre.numero }) }}</p>
              <h2 class="text-lg font-semibold">{{ chapitre.titre }}</h2>
              <p class="text-sm text-muted">{{ chapitre.description }}</p>
            </div>

            <div class="mt-auto space-y-3">
              <div class="space-y-1">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-muted">{{ t('accueil.progression') }}</span>
                  <span class="font-medium">{{ chapitre.progression }} %</span>
                </div>
                <UProgress :model-value="chapitre.progression" />
              </div>

              <ul class="space-y-1 text-sm text-muted">
                <li>{{ t('accueil.flashcards_sues', { sues: chapitre.nombreFlashcardsSues, total: chapitre.nombreFlashcards }) }}</li>
                <li>{{ libelleQuiz(chapitre) }}</li>
              </ul>
            </div>
          </div>
        </UCard>
      </NuxtLink>
    </div>
  </div>
</template>
