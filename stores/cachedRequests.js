import { defineStore } from 'pinia'

export const useCachedRequestsStore = defineStore('cachedRequests', {
  state: () => ({
    requests: {},
    etags: {},
  }),
  actions: {
    set({ cacheId, data, etag }) {
      this.requests[cacheId] = data
      this.etags[cacheId] = etag
    },
  },
})
