<template>
  <TwBasicDialog v-model="regionSwitcherVisible" class="tw:md:max-w-[75vw]">
    <template #header>{{ t('heading') }}</template>
    <p>
      {{ t('intro') }}
    </p>
    <TwRegionGrid
      :regions="regions"
      hide-current-region
      :current-region="currentRegion"
      size="lg"
      @click="closeDialog()"
    />
  </TwBasicDialog>
</template>

<script>
import { useAppStore } from '~/stores/app'
import { useRegionsStore } from '~/stores/regions'
import { useSettingsStore } from '~/stores/settings'

export default {
  setup() {
    const { t } = useI18n({ useScope: 'local' })
    return { t }
  },
  computed: {
    currentRegion() {
      return useSettingsStore().currentRegion
    },
    regionSwitcherVisible: {
      get() {
        return useAppStore().regionSwitcherVisible
      },
      set(val) {
        if (!val) {
          this.closeDialog()
        }
      },
    },
    regions() {
      const data = useRegionsStore().data || {}
      return Array.isArray(data) ? data : Object.values(data)
    },
  },
  watch: {
    $route() {
      this.closeDialog()
    },
  },
  methods: {
    closeDialog() {
      useAppStore().set('regionSwitcherVisible', false)
    },
  },
}
</script>
<i18n>
{
  "en": {
    "heading": "Start exploring",
    "intro": "Transit Tracker lets you discover many other Canadian cities and regions."
  },
  "fr": {
    "heading": "Partez à la découverte",
    "intro": "Transit Tracker vous permet de découvrir plusieurs autres villes et régions canadiennes."
  }
}
</i18n>
