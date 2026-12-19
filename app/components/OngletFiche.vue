<script setup lang="ts">
import type { Fiche } from '~/types'

const props = defineProps<{
  fiches: Fiche[]
}>()

const { t } = useLangue()

const fichesTriees = computed(() => [...props.fiches].sort((a, b) => a.ordre - b.ordre))
</script>

<template>
  <p v-if="fichesTriees.length === 0" class="text-muted">{{ t('fiche.aucune') }}</p>

  <div v-else class="space-y-6">
    <UCard v-for="fiche in fichesTriees" :key="fiche.id">
      <template #header>
        <h2 class="text-xl font-semibold">{{ fiche.titre }}</h2>
      </template>
      <ContenuMarkdown :contenu="fiche.contenu" />
    </UCard>
  </div>
</template>
