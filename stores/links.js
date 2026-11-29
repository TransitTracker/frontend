import { defineStore } from 'pinia'

export const useLinksStore = defineStore('links', {
  state: () => ({
    data: {},
  }),
  actions: {
    add(link) {
      this.data[link.id] = link
    },
    async get(id) {
      if (id in this.data) {
        return this.data[id]
      }

      const { $axios } = useNuxtApp()
      const link = await $axios.get(`/links/${id}`, {
        cacheId: `link-${id}`,
      })
      this.add(link.data.data)

      return link.data.data
    },
    async getAll() {
      const { $axios } = useNuxtApp()
      const links = await $axios.get('/links', { cacheId: 'links' })

      links.data.data.forEach((link) => {
        this.add(link)
      })
    },
  },
})
