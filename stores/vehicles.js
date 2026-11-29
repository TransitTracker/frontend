import { defineStore } from 'pinia'
import { useAgenciesStore } from './agencies'

export const useVehiclesStore = defineStore('vehicles', {
  state: () => ({
    features: {},
    selection: {},
    warning: null,
  }),
  getters: {
    counts(state) {
      const counts = {}
      Object.keys(state.features).forEach((agency) => {
        counts[agency] = state.features[agency].features.length
      })

      return counts
    },
    getVehicleById:
      (state) =>
      ({ agencySlug, vehicleId }) => {
        return state.features[agencySlug]?.features?.find(
          (vehicle) => vehicle.id === vehicleId,
        )
      },
  },
  actions: {
    set(agency, features) {
      this.features[agency.slug] = features
    },
    setSelection(selection) {
      this.selection = selection
      this.warning = null
    },
    setWarning(warning) {
      this.warning = warning
    },
    emptyData(agency) {
      delete this.features[agency.slug]
    },
    async load(agency) {
      // Do not load archived agencies
      if (agency.isArchived) {
        return
      }

      const { $axios } = useNuxtApp()
      const agenciesStore = useAgenciesStore()

      const response = await $axios.get(
        `/agencies/${agency.slug}/vehicles.geojson`,
      )
      this.set(agency, response.data)

      // Commit timestamp
      agenciesStore.setTime(agency, response.data.lastRefreshAt)

      // If selected vehicle is from this agency, replace it or erase it
      if (this.selection.agency === agency.slug) {
        const vehicle = response.data.features.find(
          ({ id }) => id === this.selection.id,
        )
        if (vehicle) this.setSelection(vehicle)
        else this.setSelection({})
      }
    },
    setSelectionWithId({ agencySlug, vehicleId }) {
      const agenciesStore = useAgenciesStore()
      const vehicle = this.features[agencySlug]?.features?.find(
        (v) => v.id === vehicleId,
      )

      if (!vehicle) {
        return {}
      }

      if (vehicle.properties.agencyId !== agenciesStore.selection?.id) {
        agenciesStore.setSelectionById(vehicle.properties.agencyId)
      }

      this.setSelection(vehicle)
    },
    setSelectionAndAgency(vehicleSelection) {
      const agenciesStore = useAgenciesStore()

      if (
        vehicleSelection.properties.agencyId !== agenciesStore.selection?.id
      ) {
        agenciesStore.setSelectionById(vehicleSelection.properties.agencyId)
      }

      this.setSelection(vehicleSelection)
    },
  },
})
