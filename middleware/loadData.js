import { useAppStore } from '~/stores/app'
import { useRegionsStore } from '~/stores/regions'
import { useSettingsStore } from '~/stores/settings'

export default defineNuxtRouteMiddleware(async (to) => {
  const appStore = useAppStore()
  const regionsStore = useRegionsStore()
  const settingsStore = useSettingsStore()

  // User has never loaded app
  if (!appStore.dataIsLoaded) {
    await appStore.loadData(to.params.region)
  }

  // Check if region is valid
  if (!(to.params.region in regionsStore.data)) {
    return abortNavigation(
      createError({
        statusMessage: 'Wrong region / Mauvaise région',
        statusCode: 404,
        fatal: true,
      }),
    )
  }

  // User has loaded app and continues with the same region
  if (settingsStore.currentRegion === to.params.region) return

  // User has loaded app but is changing region
  settingsStore.changeRegion(regionsStore.data[to.params.region])
  settingsStore.set('currentRegion', to.params.region)
})
