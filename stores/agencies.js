import { defineStore } from 'pinia'

export const useAgenciesStore = defineStore('agencies', {
  state: () => ({
    data: {},
    times: {},
    selection: {},
  }),
  actions: {
    add(agency) {
      this.data[agency.slug] = agency
    },
    setTime(agency, timestamp = null) {
      this.times[agency.slug] = timestamp
    },
    setSelection(agency) {
      this.selection = agency
    },
    remove(agency) {
      delete this.data[agency.slug]
    },
    removeTime(agency) {
      delete this.times[agency.slug]
    },
    setSelectionById(agencyId) {
      const agency = Object.values(this.data).find(({ id }) => id === agencyId)

      if (!agency) {
        return {}
      }

      this.setSelection(agency)
      return agency
    },
  },
})
