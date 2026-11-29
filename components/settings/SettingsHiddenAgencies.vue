<template>
  <div>
    <p class="tw:mb-2 tw:text-sm">{{ t('completeDesc') }}</p>
    <TwChip
      v-if="hiddenAgencies.length"
      :icon="mdiEyeCheck"
      class="tw:mb-2"
      @click="makeAllVisible"
    >
      {{ t('makeAllAgenciesVisible') }}
    </TwChip>
    <TwDetails
      v-for="region in regions"
      :key="region.slug"
      class="tw:mt-2"
      :open="region.slug === currentRegion"
    >
      <template #summary>
        <div>
          <p
            class="tw:relative tw:mb-0! tw:inline tw:text-neutral-10 tw:dark:text-neutral-90"
          >
            {{ region.name }}
            <span
              v-if="
                region.agencies.filter(({ slug }) =>
                  hiddenAgencies.includes(slug),
                ).length
              "
              class="tw:absolute tw:right-0 tw:top-0 tw:h-1.5 tw:w-1.5 tw:rounded-full tw:bg-error-40 tw:dark:bg-error-80"
            />
          </p>
          <br />
          <small
            class="tw:text-sm tw:text-neutral-variant-30 tw:dark:text-neutral-variant-80"
          >
            {{
              t(
                'hiddenAgenciesCount',
                {
                  count: region.agencies.filter(({ slug }) =>
                    hiddenAgencies.includes(slug),
                  ).length,
                  total: region.agencies.length,
                },
                region.agencies.filter(({ slug }) =>
                  hiddenAgencies.includes(slug),
                ).length,
              )
            }}
          </small>
        </div>
      </template>
      <ul
        class="tw:list-none tw:py-2 tw:pl-0! tw:*:flex tw:*:items-center tw:*:gap-1 tw:*:py-2"
      >
        <li v-for="agency in region.agencies" :key="agency.slug">
          <div
            v-for="vehicleType in agency.vehicleTypes"
            :key="vehicleType"
            :style="{ backgroundColor: agency.color, color: agency.textColor }"
            class="tw:flex tw:size-6 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full"
          >
            <TwIcon
              :path="vehicleTypesEnum[vehicleType].icon"
              class="tw:size-4!"
            />
          </div>
          <p class="tw:mb-0! tw:ml-2 tw:grow">{{ agency.name }}</p>
          <TwSwitch
            :id="agency.slug"
            :value="!hiddenAgencies.includes(agency.slug)"
            @input="toggleAgency(agency)"
          />
        </li>
      </ul>
    </TwDetails>
  </div>
</template>

<script>
import { mdiBus, mdiTram, mdiTrain, mdiEyeCheck } from '@mdi/js'
import { vehicleTypes as vehicleTypesEnum } from '~/utils/enums'
import { useRegionsStore } from '~/stores/regions'
import { useSettingsStore } from '~/stores/settings'

export default {
  setup() {
    const { t } = useI18n({ useScope: 'local' })
    return { t }
  },
  data: () => ({
    mdiEyeCheck,
    // TODO: Update backend to enum
    icons: {
      tram: mdiTram,
      train: mdiTrain,
      bus: mdiBus,
    },
    vehicleTypesEnum,
  }),
  computed: {
    currentRegion() {
      return useSettingsStore().currentRegion
    },
    hiddenAgencies() {
      return useSettingsStore().hiddenAgencies
    },
    regions() {
      return Object.values(useRegionsStore().data).map((region) => ({
        ...region,
        agencies: region.agencies.filter(({ isArchived }) => !isArchived),
      }))
    },
  },
  methods: {
    toggleAgency(agency) {
      useSettingsStore().toggleAgency(agency)
    },
    makeAllVisible() {
      useSettingsStore().makeAllAgenciesVisible()
    },
  },
}
</script>

<i18n>
  {
    "en": {
      "completeDesc": "By default, all agencies are visible. You can hide some of them here to prevent them from appearing in the interface. There can be a small delay between the activation of an agency and it's loading into the app.",
      "makeAllAgenciesVisible": "Make all agencies visible",
      "hiddenAgenciesCount": "All agencies are visible ({total}). | One agency is hidden out of {total}. | {count} agencies are hidden out of {total}."
    },
    "fr": {
      "completeDesc": "Par défaut, toutes les agences sont visibles. Vous pouvez en masquer certaines ici pour les empêcher d'apparaître dans l'interface. Il peut y avoir un léger délai entre l'activation d'une agence et son chargement dans l'application.",
      "makeAllAgenciesVisible": "Rendre toutes les agences visibles",
      "hiddenAgenciesCount": "Toutes les agences sont visibles ({total}). | Une agence masquée sur {total}. | {count} agences masquées sur {total}."
    }
  }
</i18n>
