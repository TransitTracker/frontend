import { defineStore } from 'pinia'

export const useTagsStore = defineStore('tags', {
  state: () => ({
    data: {},
  }),
  actions: {
    add(tag) {
      this.data[tag.id] = tag
    },
    set(tags) {
      this.data = tags
    },
    get(id) {
      if (id in this.data) {
        return this.data[id]
      }

      return {}
    },
    async getAll() {
      const { $axios } = useNuxtApp()
      const tags = await $axios.get('/tags', { cacheId: 'tags' })

      tags.data.data.forEach((tag) => {
        this.add(tag)
      })
    },
  },
})
