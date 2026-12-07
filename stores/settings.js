import { defineStore } from 'pinia'
import { FIELDS_DEFINITIONS, DEFAULT_TABLE_COLUMNS } from '~/utils/fields'
import { useAgenciesStore } from './agencies'
import { useRegionsStore } from './regions'
import { useVehiclesStore } from './vehicles'

// A list of all available columns for table
const availableColumns = Object.keys(FIELDS_DEFINITIONS)

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    activeAgencies: [],
    hiddenAgencies: [],
    autoRefresh: true,
    readAlerts: [],
    currentRegion: 'mtl',
    launch: 'no',
    lang: null,
    theme: 'system',
    mapSatellite: false,
    pushSubscriptionUuid: null,
    selectedTableColumns: [...DEFAULT_TABLE_COLUMNS],
    tableGroupBy: 'properties.agencyId',
    debugMode: false,
    adminMode: false,
    tableItemsPerPage: 100,
  }),
  getters: {
    availableTableColumns() {
      return availableColumns
    },
    visibleTableColumns(state) {
      return state.selectedTableColumns.filter((column) =>
        availableColumns.includes(column),
      )
    },
    hiddenTableColumns(state) {
      return availableColumns.filter(
        (column) => !state.selectedTableColumns.includes(column),
      )
    },
  },
  actions: {
    set(setting, value) {
      this[setting] = value
    },
    changeColumnOrder({ columnField, newIndex }) {
      // Delete the field from its current position
      this.selectedTableColumns.splice(
        this.selectedTableColumns.indexOf(columnField),
        1,
      )

      // Move to its new position
      this.selectedTableColumns.splice(newIndex, 0, columnField)
    },
    changeVisibilityOfColumn({ columnField, remove }) {
      if (remove) {
        this.selectedTableColumns.splice(
          this.selectedTableColumns.indexOf(columnField),
          1,
        )
      } else {
        this.selectedTableColumns.push(columnField)
      }
    },
    changeRegion(region) {
      const agenciesStore = useAgenciesStore()
      const regionsStore = useRegionsStore()
      const vehiclesStore = useVehiclesStore()

      // Change the setting
      this.set('currentRegion', region.slug)

      // Remove existing times and vehicles
      Object.keys(agenciesStore.times).forEach((slug) => {
        vehiclesStore.emptyData({ slug })
        agenciesStore.removeTime({ slug })
      })

      vehiclesStore.setSelection({})

      // Make an array of all selected agencies
      const activeAgencies = regionsStore.data[region.slug].agencies.filter(
        (agency) => !this.hiddenAgencies.includes(agency.slug),
      )

      // For each selected agency, load vehicles
      activeAgencies.forEach((agency) => {
        vehiclesStore.load(agency)
      })

      regionsStore.connectToAutoRefresh(region)
    },
    makeAllAgenciesVisible(regionScope = null) {
      const agenciesStore = useAgenciesStore()

      ;[...this.hiddenAgencies].forEach((agencySlug) => {
        const agency = agenciesStore.data[agencySlug]

        // Case when agency doesn't exist anymore
        if (!agency) {
          return
        }

        // Optional: add agencies only if part of a region
        if (regionScope) {
          const isInRegion = regionScope.includes(agencySlug)
          if (!isInRegion) {
            return
          }
        }

        this.toggleAgency(agency)
      })
    },
    toggleAgency(agency) {
      const agenciesStore = useAgenciesStore()
      const vehiclesStore = useVehiclesStore()
      const setting = [...this.hiddenAgencies]

      // Is already in array
      if (setting.includes(agency.slug)) {
        // Remove from hidden agencies
        setting.splice(setting.indexOf(agency.slug), 1)

        // Load agency if in current region
        if (agency.regions.includes(this.currentRegion)) {
          vehiclesStore.load(agency)
        }
      } else {
        // Add to hidden agencies
        setting.push(agency.slug)

        // Remove times and data
        vehiclesStore.emptyData(agency)
        agenciesStore.removeTime(agency)

        // Remove selection if necessary
        if (vehiclesStore.selection.agency === agency.slug) {
          vehiclesStore.setSelection({})
        }
      }

      // Update settings
      this.set('hiddenAgencies', setting)
    },
  },
})
