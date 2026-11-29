<template>
  <TwTextButton with-icon tag="a" :href="url" class="tw:-ml-3" target="_blank">
    <TwIcon :path="mdiCommentAlertOutline" />
    {{ t('report') }}
  </TwTextButton>
</template>

<script>
import { mdiCommentAlertOutline } from '@mdi/js'
import { useVehiclesStore } from '~/stores/vehicles'

export default {
  props: {
    vehicle: {
      type: Object,
      required: false,
      default: null,
    },
  },
  setup() {
    const { t } = useI18n({ useScope: 'local' })
    return { t }
  },
  data: () => ({
    mdiCommentAlertOutline,
  }),
  computed: {
    cVehicle() {
      if (this.vehicle) return this.vehicle
      return useVehiclesStore().selection ?? {}
    },
    url() {
      const config = useRuntimeConfig().public
      const rawUrl =
        this.$i18n.locale === 'fr' ? config.reportFr : config.reportEn
      if (!rawUrl) return '#'
      const url = new URL(rawUrl)

      url.searchParams.append('agency', this.cVehicle.properties?.agencyId)
      url.searchParams.append('id', this.cVehicle.id)
      url.searchParams.append('ref', this.cVehicle.properties?.vehicle?.id)
      url.searchParams.append('label', this.cVehicle.properties?.vehicle?.label)

      return url.href
    },
  },
}
</script>

<i18n>
  {
    "en": {
      "report": "An error with this vehicle?"
    },
    "fr": {
      "report": "Une erreur avec ce véhicule?"
    }
  }
</i18n>
