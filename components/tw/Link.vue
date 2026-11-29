<template>
  <a
    class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:rounded-lg tw:border tw:border-solid tw:border-neutral-variant-50 tw:px-2 tw:py-1 tw:text-neutral-10! tw:no-underline tw:dark:border-neutral-variant-60 tw:dark:text-neutral-90! tw:xl:px-4 tw:xl:py-2"
    :title="t('openLink')"
    :href="generatedUrl"
    target="_blank"
    :class="[
      !link.title && 'tw:pointer-events-none tw:animate-pulse tw:cursor-wait',
    ]"
  >
    <div class="tw:grow tw:space-y-1">
      <p
        v-if="link.title"
        class="tw:mb-0! tw:text-xs tw:leading-5 tw:xl:text-sm"
      >
        {{ link.title }}
      </p>
      <div
        v-else
        class="tw:h-4 tw:w-1/2 tw:rounded-sm tw:bg-neutral-variant-90 tw:dark:bg-neutral-variant-30"
      ></div>
      <p
        v-if="link.title"
        class="tw:text-2xs tw:font-medium tw:leading-4 tw:xl:text-xs"
      >
        {{ link.description }}
      </p>
      <div
        v-else
        class="tw:h-4 tw:w-1/3 tw:rounded-sm tw:bg-neutral-variant-90 tw:dark:bg-neutral-variant-30"
      ></div>
    </div>
    <TwIcon
      v-if="link.title"
      class="tw:h-5! tw:w-5! tw:shrink-0"
      :path="mdiOpenInNew"
    />
    <div
      v-else
      class="tw:h-4 tw:w-4 tw:rounded-full tw:bg-neutral-variant-90 tw:dark:bg-neutral-variant-30"
    ></div>
  </a>
</template>

<script>
import { mdiOpenInNew } from '@mdi/js'
import { useLinksStore } from '~/stores/links'

export default {
  props: {
    linkId: {
      type: Number,
      required: true,
      default: null,
    },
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
    mdiOpenInNew,
    link: {},
  }),
  computed: {
    generatedUrl() {
      if (!this.link.url) {
        return null
      }

      return this.link.url
        .replace(':id', this.vehicle.id)
        .replace(':ref', this.vehicle.properties.vehicle.id)
        .replace(':trip', this.vehicle.properties.trip.id)
    },
  },
  mounted() {
    useLinksStore()
      .get(this.linkId)
      .then((link) => {
        this.link = link
      })
  },
}
</script>

<i18n>
  {
    "en": {
      "openLink": "Open the link (in a new tab)"
    },
    "fr": {
      "openLink": "Ouvrir le lien (dans un nouvel onglet)"
    }
  }
</i18n>
