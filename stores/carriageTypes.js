import { defineStore } from 'pinia'

export const useCarriageTypesStore = defineStore('carriageTypes', {
  state: () => ({
    data: {},
  }),
  actions: {
    add(carriageType) {
      this.data[carriageType.id] = carriageType
    },
    set(carriageTypes) {
      this.data = carriageTypes
    },
    get(id) {
      if (id in this.data) {
        return this.data[id]
      }

      return {}
    },
    async getAll() {
      const { $axios } = useNuxtApp()
      const carriageTypes = await $axios.get('/carriageTypes', {
        cacheId: 'carriageTypes',
      })

      carriageTypes.data.data.forEach((carriageType) => {
        this.add(carriageType)
      })
    },
  },
})
