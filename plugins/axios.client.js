import axios from 'axios'
import { markRaw } from 'vue'
import { useSettingsStore } from '~/stores/settings'
import { useCachedRequestsStore } from '~/stores/cachedRequests'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig().public

  const api = axios.create({
    baseURL: `${config.backendHost}/v2`,
    withCredentials: true,
  })

  api.interceptors.request.use((reqConfig) => {
    const settingsStore = useSettingsStore(nuxtApp.$pinia)
    const cachedRequestsStore = useCachedRequestsStore(nuxtApp.$pinia)
    const currentLang =
      settingsStore.lang || nuxtApp.$i18n?.locale?.value || 'en'

    reqConfig.headers = {
      ...reqConfig.headers,
      'Content-Language': currentLang,
    }

    // Ask the server if the saved request is the same
    if (reqConfig.cacheId) {
      // Append language to cacheId to differentiate requests
      reqConfig.cacheId = `${reqConfig.cacheId}.${currentLang}`

      const existingEtag = cachedRequestsStore.etags[reqConfig.cacheId]

      if (existingEtag) {
        reqConfig.headers['If-None-Match'] = existingEtag
      }

      // Consider 304 as successful and not error
      reqConfig.validateStatus = (status) =>
        (status >= 200 && status < 300) || status === 304
    }

    return reqConfig
  })

  api.interceptors.response.use(
    (response) => {
      const cachedRequestsStore = useCachedRequestsStore(nuxtApp.$pinia)
      const cacheId = response.config.cacheId
      if (!cacheId) return response

      if (response.status === 304) {
        const existingData = cachedRequestsStore.requests[cacheId]

        // Inject previously cached data
        if (existingData) {
          response.data = existingData
        }

        return response
      }

      const etag = response.headers.etag
      if (etag) {
        cachedRequestsStore.set({
          cacheId,
          etag,
          data:
            response.data && typeof response.data === 'object'
              ? markRaw(response.data)
              : response.data,
        })
      }

      return response
    },
    (axiosError) => {
      const code = parseInt(axiosError.response && axiosError.response.status)

      if (code === 419) {
        return Promise.resolve(false)
      }

      if (code === 503) {
        showError({ statusCode: 503, statusMessage: 'Maintenance' })
        return Promise.resolve(false)
      }

      return Promise.reject(axiosError)
    },
  )

  return {
    provide: {
      axios: api,
    },
  }
})
