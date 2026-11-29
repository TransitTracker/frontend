import { useSettingsStore } from '~/stores/settings'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('i18n:beforeLocaleSwitch', ({ newLocale, initialSetup }) => {
    const settingsStore = useSettingsStore(nuxtApp.$pinia)

    // If first load and language is defined, continue (the layout will set the correct language)
    if (initialSetup && settingsStore.lang) return

    settingsStore.set('lang', newLocale)
  })
})
