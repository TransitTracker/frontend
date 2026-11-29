import { defineStore } from 'pinia'
import { alertStatus } from '~/utils/enums'
import { useSettingsStore } from './settings'

export const useAlertsStore = defineStore('alerts', {
  state: () => ({
    activeAlerts: {},
    allAlerts: {},
    allIsLoaded: false,
  }),
  getters: {
    getCurrentAlert(state) {
      const settingsStore = useSettingsStore()
      const result = Object.values(state.activeAlerts).filter(
        ({ id, status }) =>
          !settingsStore.readAlerts.includes(id) &&
          alertStatus[status]?.showOnTopBar,
      )

      if (!result.length) return null

      return result[0]
    },
    unreadAlertsCount(state) {
      const settingsStore = useSettingsStore()
      return Object.values(state.allAlerts).filter(
        ({ id, status }) =>
          !settingsStore.readAlerts.includes(id) && status !== 3,
      ).length
    },
  },
  actions: {
    insertActive(alerts) {
      alerts.forEach((alert) => {
        this.activeAlerts[alert.id] = alert
      })
    },
    insertAll(alerts) {
      alerts.forEach((alert) => {
        this.allAlerts[alert.id] = alert
      })
    },
    clearAll() {
      this.activeAlerts = {}
    },
    setAsLoaded() {
      this.allIsLoaded = true
    },
    // Load all active alerts that are shown in one region
    async loadForOneRegion(region) {
      const { $axios } = useNuxtApp()
      const alerts = await $axios.get(`/regions/${region}/alerts`, {
        cacheId: `alerts-${region}`,
      })
      this.insertActive(alerts.data.data)
    },
    // Load all alerts, including archive (not specific to one region)
    async loadAll(url = '/alerts') {
      const { $axios } = useNuxtApp()
      const response = await $axios.get(url, {
        cacheId: `alerts-all.${url}`,
      })

      this.insertAll(response.data.data)

      if (response.data.links?.next) {
        await this.loadAll(response.data.links.next)
      } else {
        this.setAsLoaded()
      }
    },
  },
})
