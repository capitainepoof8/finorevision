<script setup lang="ts">
import type { ResumeCasPratique } from '~/types'

const api = useApi()
const { langue, t } = useLangue()

const { data: cas, status, refresh } = await useAsyncData<ResumeCasPratique[]>(
  () => `cas-pratiques-${langue.value}`,
  () => api.listerCasPratiques(),
  { default: () => [], watch: [langue] }
)

const enChargement = computed(() => status.value === 'pending')
const enErreur = computed(() => status.value === 'error')

function progression(unCas: ResumeCasPratique): number {
  return unCas.nombreQuestions === 0
    ? 0
    : Math.round((unCas.nombreRepondues / unCas.nombreQuestions) * 100)
}

useHead(() => ({ title: t('cas.titre') }))
</script>

<template>
  <div class="mx-auto w-full max-w-4xl space-y-8 px-4 py-8">
    <header class="space-y-2">
      <h1 class="text-3xl font-bold">{{ t('cas.titre') }}</h1>
      <p class="text-muted">
        {{ t('cas.intro') }}
      </p>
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

    <div v-else-if="enChargement" class="space-y-4" aria-busy="true" :aria-label="t('cas.chargement')">
      <USkeleton v-for="n in 2" :key="n" class="h-36 w-full rounded-lg" />
    </div>

    <p v-else-if="!cas || cas.length === 0" class="text-muted">{{ t('cas.vide') }}</p>

    <div v-else class="space-y-4">
      <NuxtLink
        v-for="unCas in cas"
        :key="unCas.id"
        :to="`/cas-pratiques/${unCas.id}`"
        class="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <UCard class="transition hover:ring-2 hover:ring-primary">
          <div class="space-y-4">
            <div class="space-y-2">
              <UBadge :color="unCas.type === 'examen' ? 'primary' : 'neutral'" variant="subtle">
                {{ unCas.type === 'examen' ? t('cas.type_examen') : t('cas.type_devoir') }}
              </UBadge>
              <h2 class="text-lg font-semibold">{{ unCas.titre }}</h2>
              <p class="text-sm text-muted">{{ unCas.source }}</p>
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between text-sm">
                <span class="text-muted">{{ t('cas.reponses_redigees') }}</span>
                <span class="font-medium">{{ unCas.nombreRepondues }} / {{ unCas.nombreQuestions }}</span>
              </div>
              <UProgress :model-value="progression(unCas)" />
            </div>
          </div>
        </UCard>
      </NuxtLink>
    </div>
  </div>
</template>
