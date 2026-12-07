<template>
  <figure
    v-if="alert"
    class="tw:w-full tw:shrink-0 tw:py-2"
    :class="[alertClasses]"
  >
    <div
      class="tw:container tw:mx-auto tw:flex tw:items-center tw:gap-4 tw:px-4"
    >
      <TwIcon :path="alert.icon" class="tw:shrink-0" />
      <div class="tw:grow">
        <div class="tw:leading-6 tw:tracking-wide">
          {{ alert.title }}
        </div>
        <p
          class="tw:mb-0! tw:overflow-hidden tw:text-ellipsis tw:text-sm tw:leading-5 tw:tracking-wide"
        >
          {{ alert.subtitle }}
        </p>
      </div>
      <TwTextButton :color="buttonColor" @click="openDialog = true">
        {{ t('open') }}
      </TwTextButton>
      <TwStandardIconButton
        v-if="alert.canBeClosed"
        :title="t('close')"
        :color="buttonColor"
        class="tw:hidden tw:md:flex"
        @click="markAsRead"
      >
        <TwIcon :path="mdiClose" />
      </TwStandardIconButton>
    </div>
    <TwBasicDialog
      v-model="openDialog"
      :image-src="`url(${backendHost}/storage/content/alerts/${alert.image})`"
    >
      <template #header>
        {{ alert.title }}
      </template>
      <!-- eslint-disable vue/no-v-html -->
      <div
        class="tw:prose tw:mt-2 tw:dark:prose-invert"
        v-html="alert.body"
      ></div>
      <!-- eslint-enable vue/no-v-html -->
      <div v-if="alert.action === 'newAgencies'" class="tw:space-y-4 tw:pb-2">
        <TwAlertAgency
          v-for="slug in alert.actionParameters.agencies.split(',')"
          :key="slug"
          :agency-slug="slug"
        />
      </div>

      <template #footer>
        <div class="tw:flex tw:justify-between">
          <TwTextButton type="submit" @click="markAsRead">
            {{ t('close') }}
          </TwTextButton>
          <form method="dialog">
            <TwTextButton value="cancel">
              {{ t('onlyClose') }}
            </TwTextButton>
          </form>
        </div>
      </template>
    </TwBasicDialog>
  </figure>
</template>

<script>
import { mdiClose } from '@mdi/js'
import { useAlertsStore } from '~/stores/alerts'
import { useSettingsStore } from '~/stores/settings'

export default {
  setup() {
    const { t } = useI18n({ useScope: 'local' })
    return { t }
  },
  data: () => ({
    openDialog: false,
    mdiClose,
  }),
  computed: {
    backendHost() {
      return useRuntimeConfig().public.backendHost
    },
    alert() {
      return useAlertsStore().getCurrentAlert
    },
    alertClasses() {
      if (this.alert.color === 'error') {
        return 'tw:bg-error-40 tw:dark:bg-error-80 tw:text-white tw:dark:text-error-20'
      }

      if (this.alert.color === 'error-container') {
        return 'tw:bg-error-90 tw:dark:bg-error-30 tw:text-error-10 tw:dark:text-error-90'
      }

      return 'tw:bg-primary-30 tw:dark:bg-primary-80 tw:text-white tw:dark:text-primary-20 tw:md:bg-primary-40'
    },
    buttonColor() {
      if (this.alert.color === 'error') {
        return 'onError'
      }
      if (this.alert.color === 'error-container') {
        return 'onErrorContainer'
      }

      return 'onPrimary'
    },
    subtitle() {
      if (!this.$refs.body) return ''

      return this.$refs.body.textContent
    },
  },
  methods: {
    markAsRead() {
      const settingsStore = useSettingsStore()
      const value = [...settingsStore.readAlerts]
      value.push(this.alert.id)

      settingsStore.set('readAlerts', value)
    },
  },
}
</script>

<i18n>
{
  "en": {
    "open": "Open alert",
    "close": "Mark as read and close",
    "onlyClose": "Close"
  },
  "fr": {
    "open": "Ouvrir l'alerte",
    "close": "Marquer comme lu et fermer",
    "onlyClose": "Fermer"
  }
}
</i18n>
