<template>
  <div
    class="tt-app tw:relative tw:flex tw:font-sans tw:leading-normal tw:dark:text-white"
    :data-theme="settingsDarkMode ? 'dark' : undefined"
  >
    <div
      class="tw:relative tw:flex tw:max-w-full tw:flex-col"
      :class="[
        $route.meta.fullHeight
          ? 'tw:h-dvh tw:min-w-0 tw:flex-1 tw:overflow-hidden'
          : 'tw:min-h-dvh tw:shrink tw:grow tw:basis-auto',
      ]"
    >
      <TwTopAppBar />
      <TwNavigationRail />
      <main
        class="tw:mt-16 tw:flex tw:max-w-full tw:p-0 tw:md:mt-0 tw:md:ml-20"
        :class="[
          dataIsLoaded && 'tw:mb-16 tw:md:mb-0',
          $route.meta.fullHeight
            ? 'tw:min-h-0 tw:min-w-0 tw:flex-1 tw:overflow-hidden'
            : 'tw:shrink-0 tw:grow tw:basis-auto',
        ]"
      >
        <div
          class="tw:relative tw:max-w-full"
          :class="[
            $route.meta.fullHeight
              ? 'tw:flex tw:min-h-0 tw:min-w-0 tw:flex-1 tw:flex-col'
              : 'tw:shrink tw:grow tw:basis-auto',
          ]"
        >
          <TwAlert />
          <TwRegionSwitcher />
          <SettingsDrawer />
          <TwAlertDrawer />
          <slot />
        </div>
      </main>

      <TwNavigationBar v-if="dataIsLoaded" />
    </div>
  </div>
</template>

<script>
import {
  mdiCog,
  mdiFolderUpload,
  mdiMap,
  mdiMenuDown,
  mdiTable,
  mdiViewGrid,
} from '@mdi/js'
import { urlBase64ToUint8Array } from '@/utils/push'
import { useAppStore } from '~/stores/app'
import { useSettingsStore } from '~/stores/settings'
import { useRegionsStore } from '~/stores/regions'
import { useAlertsStore } from '~/stores/alerts'
import { useLinksStore } from '~/stores/links'
import { useTagsStore } from '~/stores/tags'
import { useCarriageTypesStore } from '~/stores/carriageTypes'

export default {
  setup() {
    const i18nHead = useLocaleHead({ seo: true })
    useHead(() => ({
      htmlAttrs: i18nHead.value.htmlAttrs,
      link: i18nHead.value.link,
      meta: [
        ...(i18nHead.value.meta || []),
        {
          name: 'theme-color',
          content: '#00639a',
          media: '(prefers-color-scheme: light)',
        },
        {
          name: 'theme-color',
          content: '#1a1c1e',
          media: '(prefers-color-scheme: dark)',
        },
      ],
    }))
  },
  data: () => ({
    loading: false,
    regionSwitcher: false,
    mdiCog,
    mdiFolderUpload,
    mdiMap,
    mdiMenuDown,
    mdiTable,
    mdiViewGrid,
  }),
  computed: {
    hasAlert() {
      return useAlertsStore().getCurrentAlert
    },
    dataIsLoaded() {
      return useAppStore().dataIsLoaded
    },
    region() {
      return this.$route.params.region || useSettingsStore().currentRegion
    },
    regionName() {
      return useRegionsStore().data[this.region]?.name
    },
    settingsAutoRefresh() {
      return useSettingsStore().autoRefresh
    },
    settingsDarkMode() {
      const setting = useSettingsStore().theme
      if (setting === 'system') {
        if (typeof window !== 'undefined' && window.matchMedia) {
          return window.matchMedia('(prefers-color-scheme: dark)').matches
        }
        return false
      }

      if (setting === 'dark') return true
      return false
    },
    settingsLang() {
      return useSettingsStore().lang
    },
    settingsLaunch() {
      return useSettingsStore().launch
    },
    settingsPushSubscriptionUuid() {
      return useSettingsStore().pushSubscriptionUuid
    },
    updateAvailable() {
      return useAppStore().updateAvailable
    },
    settingsView() {
      return useAppStore().settingsView
    },
    updatePending() {
      return useAppStore().updatePending
    },
    regionSwitcherVisible() {
      return useAppStore().regionSwitcherVisible
    },
  },
  watch: {
    settingsDarkMode(newVal) {
      useAppStore().set('darkMode', newVal)
    },
  },
  mounted() {
    const appStore = useAppStore()
    const settingsStore = useSettingsStore()

    // Set language only if defined
    if (this.settingsLang) this.$i18n.setLocale(this.settingsLang)

    // Install prompt
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault()
      appStore.set('installPrompt', event)
      appStore.set('canInstall', true)
    })

    // Update push subscription
    if (this.settingsPushSubscriptionUuid) {
      this.verifyNotificationSubscriptionStatus()
    }

    // Check for dark mode
    const darkModeSetting = settingsStore.theme
    let isDarkMode = false
    if (darkModeSetting === 'system') {
      isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
    }

    if (darkModeSetting === 'dark') isDarkMode = true
    appStore.set('darkMode', isDarkMode)

    // Import links and tag data
    useLinksStore().getAll()
    useTagsStore().getAll()
    useCarriageTypesStore().getAll()
  },
  methods: {
    async verifyNotificationSubscriptionStatus() {
      const settingsStore = useSettingsStore()
      const config = useRuntimeConfig().public

      try {
        await Notification.requestPermission()

        const registration = await navigator.serviceWorker.ready

        const pushSubscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(config.vapidKey),
        })

        const { data } = await this.$axios.post('/push/profile/verify', {
          ...pushSubscription.toJSON(),
          uuid: this.settingsPushSubscriptionUuid,
          isFrench: this.$i18n.locale === 'fr',
        })

        settingsStore.set('pushSubscriptionUuid', data.data.uuid)
      } catch {
        settingsStore.set('pushSubscriptionUuid', undefined)
      }
    },
    switchLanguage(lang) {
      useSettingsStore().set('lang', lang)
    },
  },
}
</script>
