import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  // @nuxt/devtools n'est pas installé : seul le bouton d'invitation à l'installer (devtools-onboard) serait chargé.
  devtools: { enabled: false },
  ssr: false,
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      // Mode statique (GitHub Pages) : fixé à la compilation par NUXT_PUBLIC_MODE_STATIQUE=true.
      modeStatique: process.env.NUXT_PUBLIC_MODE_STATIQUE === 'true'
    }
  },
  nitro: {
    // Le dossier contenu/ est embarqué dans le build et lu à l'exécution : useStorage('assets:contenu')
    serverAssets: [
      { baseName: 'contenu', dir: fileURLToPath(new URL('./contenu', import.meta.url)) }
    ]
  }
})
