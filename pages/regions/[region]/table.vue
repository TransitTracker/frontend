<script setup>
import { useRegionsStore } from '~/stores/regions'

definePageMeta({
  middleware: 'load-data',
  fullHeight: true,
})

const { t } = useI18n({ useScope: 'local' })
const route = useRoute()
const regionsStore = useRegionsStore()

useHead(() => {
  const region = regionsStore.data[route.params.region] || {}
  return {
    title: t('table.seoTitle', { region: region.name }),
    meta: [
      {
        name: 'robots',
        content: 'noindex',
      },
    ],
  }
})
</script>

<template>
  <div
    class="tw:isolate tw:flex tw:min-h-0 tw:w-full tw:min-w-0 tw:flex-1 tw:flex-col tw:overflow-hidden tw:bg-neutral-99 tw:dark:bg-[#1e1e1e]"
  >
    <div
      class="tw:flex tw:shrink-0 tw:items-center tw:justify-between tw:gap-x-2 tw:px-4 tw:py-2"
    >
      <div
        class="tw:flex tw:flex-wrap tw:gap-2 tw:text-sm tw:font-medium tw:leading-5 tw:text-neutral-variant-30 tw:dark:text-neutral-variant-80"
      >
        <div
          v-for="(value, column) in filters"
          :key="column"
          class="tw:flex tw:h-8 tw:items-center tw:gap-x-2 tw:rounded-lg tw:border tw:border-solid tw:border-neutral-variant-50 tw:pl-3 tw:pr-2 tw:dark:border-neutral-variant-60"
        >
          <span v-if="!(column in filterOptions)">
            {{ t(column) }}
            : {{ value }}
          </span>
          <span v-else>
            {{ t(column) }}
            : {{ filterOptions[column][value] }}
          </span>
          <button
            :title="t('removeFilter')"
            class="tw:h-4.5 tw:w-4.5"
            @click="removeFilter(column)"
          >
            <TwIcon :path="mdiClose" class="tw:h-4.5! tw:w-4.5!" />
          </button>
        </div>
      </div>
      <TwStandardIconButton
        class="tw:cursor-pointer"
        :title="t('openSettings')"
        @click="openSettings"
      >
        <TwIcon :path="mdiTableColumnPlusAfter" />
      </TwStandardIconButton>
    </div>

    <div
      v-if="columns && columns.length >= 1"
      class="tw:flex tw:min-h-0 tw:flex-1 tw:flex-col tw:border-x-0 tw:border-b-0 tw:border-t tw:border-solid tw:border-t-[#e0e0e0] tw:dark:border-t-white/12"
    >
      <div class="tw:min-h-0 tw:flex-1 tw:overflow-auto">
        <table class="tw:w-full tw:border-collapse tw:text-left tw:text-sm">
          <thead
            class="tw:sticky tw:top-0 tw:z-20 tw:bg-neutral-99 tw:text-xs tw:font-medium tw:text-neutral-variant-30 tw:shadow-[0_1px_0_0_#e0e0e0] tw:dark:bg-[#1e1e1e] tw:dark:text-neutral-variant-80 tw:dark:shadow-[0_1px_0_0_rgba(255,255,255,0.12)]"
          >
            <tr>
              <th
                v-for="column in columns"
                :key="column.value"
                class="tw:relative tw:border-r tw:border-solid tw:border-[#e0e0e0] tw:px-4 tw:py-3 tw:last:border-r-0 tw:dark:border-white/12"
                role="columnheader"
                scope="col"
                :aria-sort="
                  sortBy !== column.value
                    ? 'none'
                    : sortDesc
                      ? 'descending'
                      : 'ascending'
                "
                :aria-label="
                  t('columnAria', {
                    column: column.text,
                    sort: !column.sortable
                      ? t('sortDisabled')
                      : sortBy !== column.value
                        ? t('sortActivate')
                        : !sortDesc
                          ? t('sortDesc')
                          : t('sortRemove'),
                    filter: filters[column.value]
                      ? t('filterActivated', { value: filters[column.value] })
                      : '',
                  })
                "
                :style="{
                  width: column.width ? `${column.width}px` : undefined,
                  minWidth: column.width ? `${column.width}px` : undefined,
                }"
              >
                <div
                  class="tw:group/table tw:inline-flex tw:w-full tw:items-center tw:gap-x-1"
                >
                  <span
                    class="tw:grow tw:text-left"
                    :class="[
                      sortBy === column.value &&
                        'tw:text-black/87 tw:dark:text-white',
                      column.sortable &&
                        'tw:cursor-pointer tw:hover:text-black/87 tw:dark:hover:text-white',
                    ]"
                    @click="toggleSort(column)"
                  >
                    {{ column.text }}
                  </span>
                  <TwStandardIconButton
                    v-if="column.filterable"
                    class="tw:h-6! tw:w-6! tw:opacity-0 tw:transition-opacity tw:group-hover/table:opacity-100 tw:focus:opacity-100"
                    :class="[
                      filters[column.value] &&
                        'tw:text-primary-40 tw:opacity-100! tw:dark:text-primary-80',
                    ]"
                    @click.stop="toggleFilterModal(column.value)"
                  >
                    <TwIcon
                      class="tw:h-5! tw:w-5!"
                      :path="
                        filters[column.value] ? mdiFilter : mdiFilterOutline
                      "
                    />
                  </TwStandardIconButton>
                  <TwStandardIconButton
                    v-if="column.sortable"
                    class="tw:h-6! tw:w-6! tw:opacity-0 tw:transition-opacity tw:group-hover/table:opacity-100 tw:focus:opacity-100"
                    :class="[
                      sortBy === column.value &&
                        'tw:text-primary-40 tw:opacity-100! tw:dark:text-primary-80',
                    ]"
                    @click="toggleSort(column)"
                  >
                    <TwIcon
                      class="tw:h-5! tw:w-5! tw:transition-transform"
                      :class="[
                        sortBy === column.value && sortDesc && 'tw:rotate-180',
                      ]"
                      :path="mdiArrowUp"
                    />
                  </TwStandardIconButton>
                  <div
                    v-if="filterModal === column.value"
                    ref="filterPopover"
                    class="tw:absolute tw:top-full tw:z-30 tw:-ml-4 tw:rounded-b-lg tw:bg-neutral-variant-90 tw:p-2 tw:shadow-md tw:dark:bg-neutral-variant-30"
                    @click.stop
                  >
                    <TwSelect
                      v-if="column.value in filterOptions"
                      :id="column.value"
                      :value="filters[column.value] ?? ''"
                      :name="column.value"
                      :label="t('filterBy', { column: column.text })"
                      @input="setFilter(column.value, $event)"
                    >
                      <option value=""></option>
                      <option
                        v-for="(item, index) in filterOptions[column.value]"
                        :key="index"
                        :value="index"
                      >
                        {{ item }}
                      </option>
                    </TwSelect>
                    <TwFilledTextField
                      v-else
                      :value="filters[column.value] ?? ''"
                      :placeholder="t('filterBy', { column: column.text })"
                      :clear-text="t('clearFilter')"
                      color="background"
                      @input="setFilter(column.value, $event)"
                      @text-cleared="removeFilter(column.value)"
                    />
                  </div>
                </div>
              </th>
            </tr>
          </thead>

          <tbody
            class="tw:divide-y tw:divide-[#e0e0e0] tw:dark:divide-white/12"
          >
            <template v-for="group in groupedRows" :key="group.key ?? 'all'">
              <tr
                v-if="tableGroupBy && group.key !== null"
                class="tw:bg-neutral-95 tw:font-medium tw:dark:bg-neutral-17"
              >
                <td :colspan="columns.length" class="tw:px-4 tw:py-2">
                  <div class="tw:flex tw:items-center tw:gap-2">
                    <TwStandardIconButton
                      class="tw:h-8! tw:w-8!"
                      @click="toggleGroup(group.key)"
                    >
                      <TwIcon
                        :path="isGroupOpen(group.key) ? mdiMinus : mdiPlus"
                        class="tw:h-5! tw:w-5!"
                      />
                    </TwStandardIconButton>
                    <span>{{ agencies[group.key]?.name || group.key }}</span>
                  </div>
                </td>
              </tr>

              <template v-if="!tableGroupBy || isGroupOpen(group.key)">
                <tr
                  v-for="item in group.items"
                  :key="`${item.properties?.agencyId}-${item.id}`"
                  class="tw:transition-colors tw:hover:bg-neutral-95/60 tw:dark:hover:bg-white/4"
                >
                  <td
                    v-for="column in columns"
                    :key="column.value"
                    class="tw:border-r tw:border-solid tw:border-[#e0e0e0] tw:px-4 tw:py-2.5 tw:last:border-r-0 tw:dark:border-white/12"
                  >
                    <div
                      v-if="column.value === 'properties.tags'"
                      class="tw:flex tw:gap-2"
                    >
                      <TwTag
                        v-for="tagId in item.properties.tags"
                        :key="tagId"
                        :tag-id="tagId"
                        small
                      />
                    </div>
                    <template
                      v-else-if="column.value === 'properties.agencyId'"
                    >
                      {{ agencies[item.properties.agencyId]?.name }}
                    </template>
                    <template
                      v-else-if="column.value === 'properties.agencyShort'"
                    >
                      {{ agencies[item.properties.agencyId]?.shortName }}
                    </template>
                    <TwTimeAgo
                      v-else-if="column.value === 'properties.lastSeenAt'"
                      :timestamp="+item.properties.lastSeenAt"
                    />
                    <TwTimestamp
                      v-else-if="column.value === 'properties.firstSeenAt'"
                      :timestamp="+item.properties.firstSeenAt"
                    />
                    <template
                      v-else-if="column.value === 'properties.route.shortName'"
                    >
                      {{ item.properties.route.shortName }}
                      {{ item.properties.route.longName }}
                    </template>
                    <template
                      v-else-if="column.value === 'properties.vehicle.type'"
                    >
                      {{
                        item.properties.vehicle.type !== null
                          ? t(
                              `enums.vehicleType.label.${item.properties.vehicle.type}`,
                            )
                          : ''
                      }}
                    </template>
                    <template
                      v-else-if="column.value === 'properties.currentStatus'"
                    >
                      {{
                        item.properties.currentStatus !== null
                          ? t(
                              `enums.currentStatus.label.${item.properties.currentStatus}`,
                            )
                          : ''
                      }}
                    </template>
                    <template
                      v-else-if="
                        column.value === 'properties.trip.scheduleRelationship'
                      "
                    >
                      {{
                        item.properties.trip.scheduleRelationship !== null
                          ? t(
                              `enums.scheduleRelationship.label.${item.properties.trip.scheduleRelationship}`,
                            )
                          : ''
                      }}
                    </template>
                    <template
                      v-else-if="column.value === 'properties.congestionLevel'"
                    >
                      {{
                        item.properties.congestionLevel !== null
                          ? t(
                              `enums.congestionLevel.label.${item.properties.congestionLevel}`,
                            )
                          : ''
                      }}
                    </template>
                    <template
                      v-else-if="column.value === 'properties.occupancyStatus'"
                    >
                      {{
                        item.properties.occupancyStatus !== null
                          ? t(
                              `enums.occupancyStatus.label.${item.properties.occupancyStatus}`,
                            )
                          : ''
                      }}
                    </template>
                    <div
                      v-else-if="column.value === 'properties.carriageDetails'"
                      class="tw:flex tw:items-center tw:gap-1"
                    >
                      <template v-if="item.properties.carriageDetails?.length">
                        {{
                          t(
                            'carriageQuantity',
                            { count: item.properties.carriageDetails.length },
                            item.properties.carriageDetails.length,
                          )
                        }}
                        <TwStandardIconButton
                          :title="t('seeCarriageDetails')"
                          @click="setSelection('carriageDetails', item)"
                        >
                          <TwIcon :path="mdiTrainCarPassenger" />
                        </TwStandardIconButton>
                      </template>
                    </div>
                    <div
                      v-else-if="column.value === 'properties.actions'"
                      class="tw:flex tw:items-center tw:gap-2"
                    >
                      <TwStandardIconButton
                        :title="t('see', { see: t('externalLinks') })"
                        @click="setSelection('links', item)"
                      >
                        <TwIcon :path="mdiOpenInNew" />
                      </TwStandardIconButton>
                      <TwStandardIconButton
                        :title="t('viewMap')"
                        @click="setSelection('map', item)"
                      >
                        <TwIcon :path="mdiMapMarkerOutline" />
                      </TwStandardIconButton>
                      <TwStandardIconButton
                        v-if="item.properties.trip.blockId"
                        :title="t('see', { see: t('relatedTrips') })"
                        @click="setSelection('blocks', item)"
                      >
                        <TwIcon :path="mdiTimelineText" />
                      </TwStandardIconButton>
                    </div>
                    <template v-else>
                      {{ getCellValue(item, column.value) }}
                    </template>
                  </td>
                </tr>
              </template>
            </template>
          </tbody>
        </table>
      </div>

      <div
        class="tw:flex tw:shrink-0 tw:items-center tw:justify-between tw:gap-4 tw:border-t tw:border-solid tw:border-[#e0e0e0] tw:bg-neutral-96 tw:px-4 tw:py-2 tw:dark:border-white/12 tw:dark:bg-neutral-10"
      >
        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          <small>
            {{ t('rowsPerPage') }}
          </small>
          <TwSelect
            id="itemsPerPage"
            name="itemsPerPage"
            :value="itemsPerPage"
            @input="setItemsPerPage($event)"
          >
            <option
              v-for="rowPerPage in [25, 50, 100, 150, 200, -1]"
              :key="rowPerPage"
              :value="rowPerPage"
            >
              {{ rowPerPage === -1 ? t('paginationAll') : rowPerPage }}
            </option>
          </TwSelect>
        </div>
        <div
          class="tw:flex tw:flex-wrap tw:items-center tw:justify-end tw:gap-2"
        >
          <small>
            {{
              t('paginationPosition', {
                start: sortedVehicles.length === 0 ? 0 : pageStart + 1,
                end: pageStop,
                total: sortedVehicles.length,
              })
            }}
          </small>
          <span class="tw:flex tw:gap-2">
            <TwFilledIconButton
              color="tonal"
              :disabled="currentPage <= 1"
              :title="t('previousPage')"
              @click="currentPage = currentPage - 1"
            >
              <TwIcon :path="mdiChevronLeft" />
            </TwFilledIconButton>
            <TwFilledIconButton
              color="tonal"
              :disabled="currentPage >= pageCount"
              :title="t('nextPage')"
              @click="currentPage = currentPage + 1"
            >
              <TwIcon :path="mdiChevronRight" />
            </TwFilledIconButton>
          </span>
        </div>
      </div>
    </div>

    <div
      v-else
      class="tw:flex tw:w-full tw:flex-col tw:items-center tw:justify-center tw:gap-4 tw:px-4 tw:py-8 tw:text-center"
    >
      <TwIcon
        :path="mdiTableColumnPlusBefore"
        class="tw:h-12 tw:w-12 tw:text-primary-10 tw:md:h-32 tw:md:w-32 tw:dark:text-primary-90"
      />
      <h1
        class="tw:font-medium tw:leading-8 tw:md:text-[1.75rem] tw:md:font-normal tw:md:leading-9"
      >
        {{ t('noColumns') }}
      </h1>
      <p class="tw:font-medium tw:leading-6">
        {{ t('noColumnsInstructions') }}
      </p>
      <TwFilledButton with-icon @click="openSettings">
        <TwIcon :path="mdiTableColumnPlusAfter" />
        {{ t('openSettingsShort') }}
      </TwFilledButton>
    </div>

    <TwBasicDialog v-model="linksDialog">
      <template #header>{{ t('externalLinks') }}</template>
      <VehicleSheetLinksList />
      <template #footer>
        <div class="tw:flex tw:items-center tw:justify-between">
          <VehicleSheetReportButton />

          <TwTextButton class="tw:float-right" value="cancel">
            {{ t('close') }}
          </TwTextButton>
        </div>
      </template>
    </TwBasicDialog>
    <TwBasicDialog v-model="blocksDialog">
      <template #header>{{ t('relatedTrips') }}</template>
      <VehicleSheetTripsList :is-open="blocksDialog" class="tw:-mx-2" />
    </TwBasicDialog>
    <TwBasicDialog v-model="carriageDetailsDialog">
      <template #header>{{ t('carriageDetails') }}</template>
      <VehicleSheetCarriagesList v-if="carriageDetailsDialog" />
    </TwBasicDialog>
  </div>
</template>

<script>
import {
  mdiMagnify,
  mdiMapMarker,
  mdiMinus,
  mdiOpenInNew,
  mdiPlus,
  mdiMapMarkerOutline,
  mdiTableColumnPlusAfter,
  mdiFilter,
  mdiFilterOutline,
  mdiClose,
  mdiTableColumnPlusBefore,
  mdiTimelineText,
  mdiArrowUp,
  mdiTooltipEdit,
  mdiFormatListGroup,
  mdiMenu,
  mdiChevronLeft,
  mdiChevronRight,
  mdiTrainCarPassenger,
} from '@mdi/js'
import { FIELDS_DEFINITIONS } from '~/utils/fields'
import { useAgenciesStore } from '~/stores/agencies'
import { useAppStore } from '~/stores/app'
import { useRegionsStore } from '~/stores/regions'
import { useSettingsStore } from '~/stores/settings'
import { useVehiclesStore } from '~/stores/vehicles'

export default {
  data() {
    return {
      mdiTableColumnPlusAfter,
      mdiMagnify,
      mdiMapMarker,
      mdiMinus,
      mdiOpenInNew,
      mdiPlus,
      mdiMapMarkerOutline,
      mdiFilter,
      mdiFilterOutline,
      mdiClose,
      mdiTableColumnPlusBefore,
      mdiTimelineText,
      mdiArrowUp,
      mdiTooltipEdit,
      mdiFormatListGroup,
      mdiMenu,
      mdiChevronLeft,
      mdiChevronRight,
      mdiTrainCarPassenger,
      availableColumns: ['agency'],
      linksDialog: false,
      blocksDialog: false,
      carriageDetailsDialog: false,
      searchColumn: 'ref',
      filterModal: null,
      sortBy: null,
      sortDesc: true,
      currentPage: 1,
      collapsedGroups: {},
    }
  },
  computed: {
    adminMode() {
      return useSettingsStore().adminMode
    },
    agencies() {
      return Object.fromEntries(
        Object.values(useAgenciesStore().data).map((item) => [item.id, item]),
      )
    },
    columns() {
      return useSettingsStore().visibleTableColumns.map((column) => ({
        text: this.$t(FIELDS_DEFINITIONS[column].value),
        divider: true,
        filterable: true,
        sortable: true,
        ...FIELDS_DEFINITIONS[column],
      }))
    },
    darkMode() {
      return useAppStore().darkMode
    },
    filterableColumns() {
      return this.columns.filter((column) => column.filterable)
    },
    region() {
      return useRegionsStore().data[this.$route.params.region] || {}
    },
    filters() {
      return useAppStore().filters
    },
    filterOptions() {
      const resolveEnumMap = (key) => {
        const raw = this.$tm(key)
        if (!raw || typeof raw !== 'object') return {}
        return Object.fromEntries(
          Object.entries(raw).map(([k, v]) => [k, this.$rt(v)]),
        )
      }

      return {
        'properties.vehicle.type': resolveEnumMap('enums.vehicleType.label'),
        'properties.trip.scheduleRelationship': resolveEnumMap(
          'enums.scheduleRelationship.label',
        ),
        'properties.currentStatus': resolveEnumMap('enums.currentStatus.label'),
        'properties.congestionLevel': resolveEnumMap(
          'enums.congestionLevel.label',
        ),
        'properties.occupancyStatus': resolveEnumMap(
          'enums.occupancyStatus.label',
        ),
      }
    },
    tableGroupBy() {
      return useSettingsStore().tableGroupBy
    },
    itemsPerPage() {
      return useSettingsStore().tableItemsPerPage ?? 100
    },
    vehicles() {
      // Get all vehicles
      return Object.values(useVehiclesStore().features)
        .flatMap(({ features }) => features)
        .filter((item) => {
          return Object.entries(this.filters).every(([key, searchTerm]) => {
            // Ignore empty searchTerm
            if (!searchTerm) return true

            // Exception for agencies column
            if (key.includes('agency')) {
              return `${this.agencies[item.properties.agencyId]?.name ?? ''} ${
                this.agencies[item.properties.agencyId]?.shortName ?? ''
              }`
                .toUpperCase()
                .includes(searchTerm.toString().toUpperCase())
            }

            // Exception for route short name since it's used with route long name
            if (key === 'properties.route.shortName') {
              return `${item.properties.route.shortName ?? ''} ${
                item.properties.route.longName ?? ''
              }`
                .toUpperCase()
                .includes(searchTerm.toString().toUpperCase())
            }

            return (this.getCellValue(item, key) ?? '')
              .toString()
              .toUpperCase()
              .includes(searchTerm.toString().toUpperCase())
          })
        })
    },
    sortedVehicles() {
      if (!this.sortBy) return this.vehicles

      const col = this.columns.find((c) => c.value === this.sortBy)
      const list = [...this.vehicles]

      list.sort((itemA, itemB) => {
        const valA = this.getCellValue(itemA, this.sortBy)
        const valB = this.getCellValue(itemB, this.sortBy)

        let res = 0
        if (col?.sort) {
          res = col.sort(valA, valB)
        } else {
          if (valA === valB) res = 0
          else if (valA === null || valA === undefined) res = -1
          else if (valB === null || valB === undefined) res = 1
          else if (typeof valA === 'number' && typeof valB === 'number') {
            res = valA - valB
          } else {
            res = valA.toString().localeCompare(valB.toString(), undefined, {
              numeric: true,
            })
          }
        }

        return this.sortDesc ? -res : res
      })

      return list
    },
    pageCount() {
      if (this.itemsPerPage === -1 || this.sortedVehicles.length === 0) return 1
      return Math.ceil(this.sortedVehicles.length / this.itemsPerPage)
    },
    pageStart() {
      if (this.itemsPerPage === -1) return 0
      return (this.currentPage - 1) * this.itemsPerPage
    },
    pageStop() {
      if (this.itemsPerPage === -1) return this.sortedVehicles.length
      return Math.min(
        this.pageStart + this.itemsPerPage,
        this.sortedVehicles.length,
      )
    },
    paginatedVehicles() {
      if (this.itemsPerPage === -1) return this.sortedVehicles
      return this.sortedVehicles.slice(this.pageStart, this.pageStop)
    },
    groupedRows() {
      if (!this.tableGroupBy) {
        return [{ key: null, items: this.paginatedVehicles }]
      }

      const groups = new Map()
      this.paginatedVehicles.forEach((item) => {
        const key = this.getCellValue(item, this.tableGroupBy)
        if (!groups.has(key)) {
          groups.set(key, [])
        }
        groups.get(key).push(item)
      })

      return Array.from(groups.entries()).map(([key, items]) => ({
        key,
        items,
      }))
    },
  },
  watch: {
    pageCount(newCount) {
      if (this.currentPage > newCount) {
        this.currentPage = Math.max(1, newCount)
      }
    },
  },
  mounted() {
    document.addEventListener('click', this.onDocumentClick)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.onDocumentClick)
  },
  methods: {
    onDocumentClick() {
      if (this.filterModal) {
        this.resetFilterModal()
      }
    },
    toggleFilterModal(columnValue) {
      this.filterModal = this.filterModal === columnValue ? null : columnValue
    },
    getCellValue(item, path) {
      return path.split('.').reduce((acc, part) => acc?.[part], item)
    },
    isGroupOpen(groupKey) {
      return !this.collapsedGroups[groupKey]
    },
    toggleGroup(groupKey) {
      this.collapsedGroups[groupKey] = !this.collapsedGroups[groupKey]
    },
    formatDate(value) {
      if (!value) return ''

      const date = new Date(value)

      if (date instanceof Date && !isNaN(date)) {
        return Intl.DateTimeFormat(this.$i18n.locale, {
          dateStyle: 'long',
          timeStyle: 'short',
        }).format(date)
      }

      return ''
    },
    resetFilterModal() {
      this.filterModal = null
    },
    openSettings() {
      useAppStore().set('settingsView', 'listColumns')
    },
    removeFilter(column) {
      useAppStore().removeFilter(column)
    },
    setFilter(column, value) {
      const stringValue = value?.target?.value ?? value
      useAppStore().setFilter(column, stringValue)
      this.currentPage = 1
    },
    setSelection(action, vehicle) {
      useVehiclesStore().setSelectionAndAgency(vehicle)

      switch (action) {
        case 'links':
          this.linksDialog = true
          break

        case 'blocks':
          this.blocksDialog = true
          break

        case 'carriageDetails':
          this.carriageDetailsDialog = true
          break

        case 'map':
          this.$router.push(
            this.$localePath(`/regions/${this.$route.params.region}/map`),
          )
          break

        default:
          break
      }
    },
    setItemsPerPage(itemsPerPage) {
      useSettingsStore().set('tableItemsPerPage', +itemsPerPage)
      this.currentPage = 1
    },
    toggleSort({ value, sortable }) {
      if (!sortable) {
        return false
      }

      if (this.sortBy === value && !this.sortDesc) {
        // Current column is sorting asc, sort desc
        this.sortDesc = true
      } else if (this.sortBy === value && this.sortDesc) {
        // Current column is sorting desc, reset sort
        this.sortDesc = false
        this.sortBy = null
      } else {
        // New column sorting
        this.sortBy = value
        this.sortDesc = false
      }
    },
  },
}
</script>

<i18n>
  {
    "en": {
      "openSettings": "Open settings to choose columns",
      "filterBy": "Filter by {column}",
      "clearFilter": "Clear fitler",
      "removeFilter": "Remove filter",
      "noColumns": "You don't have any columns visible yet!",
      "noColumnsInstructions": "Go to the settings to add the columns of your choice. You can also choose the order of the columns.",
      "openSettingsShort": "Open settings",
      "columnAria": "{column}: {sort} {filter}",
      "sortActivate": "Not sorted. Activate to sort ascending.",
      "sortDesc": "Sorted ascending. Activate to sort descending.",
      "sortRemove": "Sorted descending. Activate to remove sorting.",
      "sortDisabled": "It is not possible to sort this column.",
      "filterActivated": "Filtered using the term: {value}.",
      "see": "See {see}",
      "externalLinks": "External Links",
      "viewMap": "View on the map",
      "relatedTrips": "Related Trips",
      "close": "Close",
      "rowsPerPage": "Rows per page:",
      "paginationAll": "All",
      "paginationPosition": "{start}-{end} of {total}",
      "previousPage": "Previous page",
      "nextPage": "Next page",
      "carriageDetails": "Train Composition",
      "seeCarriageDetails": "See Train Composition",
      "carriageQuantity": "None | One carriage | {count} carriages"
    },
    "fr": {
      "openSettings": "Ouvrir les paramètres pour choisir les colonnes",
      "filterBy": "Filtrer par {column}",
      "clearFilter": "Vider le filtre",
      "removeFilter": "Retirer le filtre",
      "noColumns": "Vous n'avez pas encore de colonnes visibles!",
      "noColumnsInstructions": "Rendez-vous dans les paramètres afin d'ajouter les colonnes de votre choix. Vous pouvez également choisir l'ordre des colonnes.",
      "openSettingsShort": "Ouvrir les paramètres",
      "columnAria": "{column} : {sort} {filter}",
      "sortActivate": "Non trié. Activer pour trier par ordre croissant.",
      "sortDesc": "Tri croissant. Activer pour trier par ordre décroissant.",
      "sortRemove": "Tri décroissant. Activer pour retirer le tri.",
      "sortDisabled": "Il n'est pas possible de trier cette colonne.",
      "filterActivated": "Filtré avec le terme : {value}.",
      "see": "Voir les {see}",
      "externalLinks": "Liens externes",
      "viewMap": "Voir sur la carte",
      "relatedTrips": "Voyages reliés",
      "close": "Fermer",
      "rowsPerPage": "Lignes par page :",
      "paginationAll": "Tout",
      "paginationPosition": "{start}-{end} sur {total}",
      "previousPage": "Page précédente",
      "nextPage": "Page suivante",
      "carriageDetails": "Composition du train",
      "seeCarriageDetails": "Voir la composition du train",
      "carriageQuantity": "None | Un élément | {count} éléments"
    }
  }
</i18n>
