<template>
  <div />
</template>

<script setup>
import { useAppStore } from '~/stores/app'
import { useSettingsStore } from '~/stores/settings'

definePageMeta({
  middleware: [
    (to) => {
      const appStore = useAppStore()
      const settingsStore = useSettingsStore()

      appStore.set('alertsView', `show/${to.params.id}`)

      if (to.query.region) {
        return navigateTo(`/regions/${to.query.region}`)
      }
      return navigateTo(`/regions/${settingsStore.currentRegion}`)
    },
  ],
})
</script>
