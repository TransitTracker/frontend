<template>
  <div>
    <div
      class="tw:flex tw:flex-col tw:gap-2 tw:rounded-xl tw:bg-secondary-90 tw:p-4 tw:text-sm tw:text-secondary-30 tw:dark:bg-secondary-30 tw:dark:text-secondary-90"
    >
      <div class="tw:flex tw:items-center tw:gap-2">
        <TwIcon :path="mdiInformationOutline" />
        <b>{{ t('emptyColumnsTitle') }}</b>
      </div>
      {{ t('emptyColumns') }}
    </div>
    <h3 class="tw:mt-4 tw:text-xs tw:font-medium tw:leading-4">
      {{ t('visible') }}
    </h3>
    <draggable
      v-model="visibleColumns"
      group="tableColumns"
      draggable=".tableColumns"
      :item-key="(el) => el"
      class="tw:mt-2 tw:space-y-2"
    >
      <template #item="{ element: column }">
        <div
          class="tableColumns tw:flex tw:h-8 tw:items-center tw:gap-x-2 tw:rounded-lg tw:bg-neutral-variant-90 tw:pl-2 tw:pr-4 tw:text-sm tw:text-neutral-variant-30 tw:dark:bg-neutral-variant-30 tw:dark:text-neutral-variant-80"
        >
          <TwIcon :path="mdiReorderHorizontal" class="tw:h-4.5! tw:w-4.5!" />
          <span>{{ getLabel(column) }}</span>
        </div>
      </template>
      <template #footer>
        <div
          v-if="!visibleColumns.length"
          class="tw:flex tw:items-center tw:justify-center tw:rounded-xl tw:border tw:border-dashed tw:border-neutral-variant-50 tw:px-4 tw:py-4 tw:dark:border-neutral-variant-60"
        >
          {{ t('dropHereVisible') }}
        </div>
      </template>
    </draggable>
    <div class="tw:mt-2 tw:flex tw:flex-wrap tw:gap-2">
      <TwChip
        v-if="visibleColumns.length !== availableColumns.length"
        :icon="mdiTableColumnPlusAfter"
        @click="addAll"
      >
        {{ t('addAll') }}
      </TwChip>
      <TwChip
        v-if="!isCurrentlyDefault"
        :icon="mdiTableRefresh"
        @click="resetToDefault"
      >
        {{ t('resetToDefault') }}
      </TwChip>
    </div>
    <h3 class="tw:mt-4 tw:text-xs tw:font-medium tw:leading-4">
      {{ t('hidden') }}
    </h3>
    <draggable
      v-model="hiddenColumns"
      group="tableColumns"
      class="tw:mt-2 tw:space-y-2"
      draggable=".tableColumns"
      :item-key="(el) => el"
    >
      <template #item="{ element: column }">
        <div
          class="tableColumns tw:flex tw:h-8 tw:items-center tw:gap-x-2 tw:rounded-lg tw:bg-neutral-variant-90 tw:pl-2 tw:pr-4 tw:text-sm tw:text-neutral-variant-30 tw:dark:bg-neutral-variant-30 tw:dark:text-neutral-variant-80"
        >
          <TwIcon :path="mdiReorderHorizontal" class="tw:h-4.5! tw:w-4.5!" />
          <span>{{ getLabel(column) }}</span>
        </div>
      </template>
      <template #header>
        <div
          v-if="!hiddenColumns.length"
          class="tw:flex tw:items-center tw:justify-center tw:rounded-xl tw:border tw:border-dashed tw:border-neutral-variant-50 tw:px-4 tw:py-4 tw:dark:border-neutral-variant-60"
        >
          {{ t('dropHereHidden') }}
        </div>
      </template>
    </draggable>
  </div>
</template>

<script>
import draggable from 'vuedraggable'

import {
  mdiReorderHorizontal,
  mdiTableColumnPlusAfter,
  mdiTableRefresh,
  mdiInformationOutline,
} from '@mdi/js'
import { FIELDS_DEFINITIONS, DEFAULT_TABLE_COLUMNS } from '~/utils/fields'
import { useSettingsStore } from '~/stores/settings'

export default {
  components: {
    draggable,
  },
  setup() {
    const { t } = useI18n({ useScope: 'local' })
    return { t }
  },
  data: () => ({
    mdiReorderHorizontal,
    mdiTableColumnPlusAfter,
    mdiTableRefresh,
    mdiInformationOutline,
  }),
  computed: {
    availableColumns() {
      return useSettingsStore().availableTableColumns
    },
    visibleColumns: {
      get() {
        return useSettingsStore().visibleTableColumns
      },
      set(value) {
        useSettingsStore().set('selectedTableColumns', value)
      },
    },
    hiddenColumns: {
      get() {
        return useSettingsStore().hiddenTableColumns
      },
      set(value) {
        useSettingsStore().set(
          'selectedTableColumns',
          this.availableColumns.filter((column) => !value.includes(column)),
        )
      },
    },
    isCurrentlyDefault() {
      if (this.visibleColumns.length !== DEFAULT_TABLE_COLUMNS.length)
        return false

      return this.visibleColumns.every(
        (value, index) => value === DEFAULT_TABLE_COLUMNS[index],
      )
    },
  },
  methods: {
    addAll() {
      useSettingsStore().set('selectedTableColumns', [
        ...this.visibleColumns,
        ...this.hiddenColumns,
      ])
    },
    getLabel(column) {
      const key = FIELDS_DEFINITIONS[column]?.value
      return key ? this.t(key) : column
    },
    resetToDefault() {
      useSettingsStore().set('selectedTableColumns', [...DEFAULT_TABLE_COLUMNS])
    },
  },
}
</script>

<style>
.table-column-move {
  transition: transform 300ms ease-in-out;
}
</style>

<i18n>
  {
    "en": {
      "emptyColumnsTitle": "Empty columns",
      "emptyColumns": "Each agency provides different data, which means some columns may be empty. Transit Tracker strives to retrieve as much information as possible, as long as it is provided by the agency.",
      "visible": "Visible",
      "addAll": "Make all columns visible",
      "hidden": "Hidden",
      "dropHereVisible": "Grab and drop a column here to make it visible",
      "dropHereHidden": "Grab and drop a column here to hide it",
      "resetToDefault": "Reset to default values"
    },
    "fr": {
      "emptyColumnsTitle": "Colonnes vides",
      "emptyColumns": "Chaque agence fournit des données différentes, ce qui peut rendre certaines colonnes vides. Transit Tracker s’efforce de récupérer le maximum d’informations disponibles, tant que celles-ci sont fournies par l’agence.",
      "visible": "Visible",
      "addAll": "Rendre toutes les colonnes visibles",
      "hidden": "Caché",
      "dropHereVisible": "Prenez et déposez une colonne ici pour la rendre visible",
      "dropHereHidden": "Prenez et déposez une colonne ici pour la masquer",
      "resetToDefault": "Réinitialiser aux valeurs par défaut"
    }
  }
</i18n>
