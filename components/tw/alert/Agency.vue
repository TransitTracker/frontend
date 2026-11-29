<template>
  <li
    class="tw:relative tw:flex tw:justify-between tw:gap-x-2 tw:overflow-hidden tw:rounded-lg tw:px-2 tw:py-1 tw:text-sm tw:leading-5 tw:md:p-2"
    :style="{ backgroundColor: `${agency.color}26` }"
  >
    <div>
      <b class="tw:font-medium">
        {{ agency.name }}
      </b>
      <p class="tw:mb-0!">
        {{ regions }}
      </p>
    </div>
    <div
      class="tw:absolute tw:inset-y-0 tw:-right-4 tw:h-full tw:w-20 tw:skew-x-18"
      :style="{ backgroundColor: agency.color }"
    ></div>
    <TwStandardIconButton
      type="button"
      :style="{ color: agency.textColor }"
      @click="toggleAgency()"
    >
      <TwIcon
        :path="hiddenAgencies.includes(agency.slug) ? mdiPlusCircle : mdiCheck"
      />
    </TwStandardIconButton>
  </li>
</template>

<script>
import { mdiPlusCircle, mdiCheck } from '@mdi/js'
import { useAgenciesStore } from '~/stores/agencies'
import { useRegionsStore } from '~/stores/regions'
import { useSettingsStore } from '~/stores/settings'

export default {
  props: {
    agencySlug: {
      type: String,
      required: true,
    },
  },
  data: () => ({
    mdiPlusCircle,
    mdiCheck,
  }),
  computed: {
    hiddenAgencies() {
      return useSettingsStore().hiddenAgencies
    },
    agency() {
      return useAgenciesStore().data[this.agencySlug]
    },
    regions() {
      const regionsData = useRegionsStore().data
      return this.agency.regions
        .map((regionSlug) => regionsData[regionSlug]?.name)
        .join(' • ')
    },
  },
  methods: {
    toggleAgency() {
      useSettingsStore().toggleAgency(this.agency)
    },
  },
}
</script>
