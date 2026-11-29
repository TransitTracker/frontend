import { useSettingsStore } from '~/stores/settings'
import { useCachedRequestsStore } from '~/stores/cachedRequests'

function readStorage(key, legacyRootKey) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && legacyRootKey in parsed) {
      return parsed[legacyRootKey]
    }
    return parsed
  } catch {
    return null
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const configs = {
    settings: {
      storageKey: 'transit-tracker-settings',
      legacyKey: 'settings',
    },
    cachedRequests: {
      storageKey: 'transit-tracker-cache',
      legacyKey: 'cachedRequests',
    },
  }

  nuxtApp.$pinia.use(({ store }) => {
    const config = configs[store.$id]
    if (!config) return

    const saved = readStorage(config.storageKey, config.legacyKey)
    if (saved && typeof saved === 'object') {
      store.$patch(saved)
    }

    store.$subscribe(
      (_mutation, state) => {
        try {
          window.localStorage.setItem(config.storageKey, JSON.stringify(state))
        } catch {
          // Ignore storage quota errors
        }
      },
      { detached: true },
    )
  })

  // Ensure both persisted stores are initialized immediately
  useSettingsStore(nuxtApp.$pinia)
  useCachedRequestsStore(nuxtApp.$pinia)
})
