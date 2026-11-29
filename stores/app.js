import { defineStore } from 'pinia'
import { useRegionsStore } from './regions'
import { useSettingsStore } from './settings'
import { useVehiclesStore } from './vehicles'
import { useAlertsStore } from './alerts'

export const useAppStore = defineStore('app', {
  state: () => ({
    firstLoad: true,
    dataIsLoaded: false,
    canInstall: false,
    installPrompt: null,
    installOutcome: null,
    updateAvailable: false,
    regionSwitcherVisible: false,
    updatePending: false,
    filters: {},
    settingsView: false,
    alertsView: false,
    darkMode: false,
  }),
  actions: {
    setDataAsLoaded() {
      this.dataIsLoaded = true
    },
    set(key, value) {
      this[key] = value

      // Ensure that only one side sheet is open at a time
      if (key === 'settingsView') this.alertsView = false
      if (key === 'alertsView') this.settingsView = false
    },
    setFilter(column, stringValue) {
      this.filters[column] = stringValue

      // Delete the filter if it's empty
      if (stringValue === '' || !stringValue) {
        delete this.filters[column]
      }
    },
    removeFilter(column) {
      delete this.filters[column]
    },
    async loadData(regionSlug) {
      const regionsStore = useRegionsStore()
      const settingsStore = useSettingsStore()
      const vehiclesStore = useVehiclesStore()
      const alertsStore = useAlertsStore()

      await regionsStore.loadAll()

      // Check if region exists
      if (!(regionSlug in regionsStore.data)) {
        return false
      }

      // Set the currentRegion
      settingsStore.set('currentRegion', regionSlug)

      // Make an array of all visible agencies
      const visibleAgencies = regionsStore.data[regionSlug].agencies.filter(
        (agency) => !settingsStore.hiddenAgencies.includes(agency.slug),
      )

      // For each selected agency, load vehicles
      visibleAgencies.forEach((agency) => {
        vehiclesStore.load(agency)
      })

      // Load alerts for this region
      alertsStore.loadForOneRegion(regionSlug)

      this.setDataAsLoaded()

      // Connect to auto refresh
      regionsStore.connectToAutoRefresh({ slug: regionSlug })

      return true
    },
    promptInstaller() {
      this.set('canInstall', false)

      this.installPrompt.prompt()
      this.installPrompt.userChoice.then((choice) => {
        this.set('installOutcome', choice.outcome)
        this.set('installPrompt', null)
      })
    },
  },
})
