<script setup lang="ts">
import type { Langue } from '~/composables/useLangue'

const modeCouleur = useColorMode()
const { langue, changerLangue, t } = useLangue()

const modeStatique = useRuntimeConfig().public.modeStatique

const estSombre = computed(() => modeCouleur.value === 'dark')

const langues: { code: Langue, libelle: string, cle: string }[] = [
  { code: 'fr', libelle: 'FR', cle: 'langue.passer_fr' },
  { code: 'en', libelle: 'EN', cle: 'langue.passer_en' }
]

function basculerTheme() {
  modeCouleur.preference = estSombre.value ? 'light' : 'dark'
}

useHead(() => ({ title: t('site.titre') }))
</script>

<template>
  <UApp>
    <header class="border-b border-default">
      <UContainer class="flex flex-wrap items-center justify-between gap-2 py-3">
        <NuxtLink to="/" class="text-lg font-semibold">
          {{ t('site.titre') }}
        </NuxtLink>
        <nav class="flex items-center gap-2">
          <UButton to="/revision-rapide" variant="ghost" color="neutral" :label="t('nav.revision_rapide')" />
          <UButton to="/cas-pratiques" variant="ghost" color="neutral" :label="t('nav.cas_pratiques')" />
          <div class="flex items-center" role="group" :aria-label="t('nav.langue_aria')">
            <UButton
              v-for="l in langues"
              :key="l.code"
              size="sm"
              :variant="langue === l.code ? 'solid' : 'ghost'"
              :color="langue === l.code ? 'primary' : 'neutral'"
              :label="l.libelle"
              :aria-label="t(l.cle)"
              :aria-pressed="langue === l.code"
              @click="changerLangue(l.code)"
            />
          </div>
          <UButton
            :icon="estSombre ? 'i-lucide-sun' : 'i-lucide-moon'"
            variant="ghost"
            color="neutral"
            :aria-label="t('nav.theme_aria')"
            @click="basculerTheme"
          />
        </nav>
      </UContainer>
    </header>

    <UContainer class="py-6">
      <NuxtPage />
    </UContainer>

    <footer v-if="modeStatique" class="pb-6 text-center text-xs text-dimmed">
      {{ t('statique.progression_navigateur') }}
    </footer>
  </UApp>
</template>
