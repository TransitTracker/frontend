import { defineStore } from 'pinia'
import { useAgenciesStore } from './agencies'
import { useSettingsStore } from './settings'
import { useVehiclesStore } from './vehicles'

export const useRegionsStore = defineStore('regions', {
  state: () => ({
    data: {},
  }),
  actions: {
    add(region) {
      this.data[region.slug] = region
    },
    async loadAll() {
      const { $axios } = useNuxtApp()
      const agenciesStore = useAgenciesStore()
      const settingsStore = useSettingsStore()
      const agenciesSlugs = []

      // Get all regions and agencies, commit it to the store
      const response = await $axios.get('/regions', { cacheId: 'regions' })
      response.data.data.forEach((region) => {
        this.add(region)
        region.agencies.forEach((agency) => {
          agenciesStore.add(agency)
          agenciesSlugs.push(agency.slug)
        })
      })

      // Return regions slugs with agencies slugs
      const slugs = response.data.data.map((region) => region.slug)

      // Migrate old activeAgencies settings
      if (settingsStore.activeAgencies.length) {
        const hiddenAgencies = agenciesSlugs.filter(
          (slug) => !settingsStore.activeAgencies.includes(slug),
        )

        // Save settings
        settingsStore.set('hiddenAgencies', hiddenAgencies)
        settingsStore.set('activeAgencies', [])
      }

      return slugs
    },
    connectToAutoRefresh(region) {
      const { $echo } = useNuxtApp()
      const settingsStore = useSettingsStore()
      const agenciesStore = useAgenciesStore()
      const vehiclesStore = useVehiclesStore()

      if (!$echo) return

      // Remove any existing channels
      Object.keys($echo.connector?.channels || {}).forEach((channel) => {
        $echo.leave(channel)
      })

      // Add the new channel
      $echo.channel(region.slug).listen('VehiclesUpdated', (event) => {
        // Check if autoRefresh is enabled and if agency is hidden in settings
        if (!settingsStore.autoRefresh) return false
        if (settingsStore.hiddenAgencies.includes(event.slug)) {
          return false
        }

        // Find agency
        const agency = agenciesStore.data[event.slug]

        // If doesn't exist, don't proceed
        if (!agency) return false

        vehiclesStore.load(agency)
      })
    },
  },
})
