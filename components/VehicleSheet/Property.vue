<template>
  <div
    v-if="content"
    class="tw:flex tw:min-h-12 tw:items-center tw:xl:min-h-14"
    :class="[property.help && 'tw:-mr-1.5 tw:md:-mr-2']"
  >
    <TwIcon
      :path="property.icon"
      class="tw:text-primary-40 tw:dark:text-primary-80 tw:shrink-0"
    />
    <div class="tw:ml-3">
      <dt
        class="tw:text-2xs tw:font-medium tw:leading-4 tw:text-neutral-variant-30 tw:xl:text-xs tw:dark:text-neutral-variant-80"
      >
        {{ t(property.value) }}
      </dt>
      <dd
        class="tw:mb-0 tw:text-sm tw:leading-6 tw:xl:text-base"
        :class="[property.isId && 'tw:break-all']"
      >
        {{ property.format ? format(content) : content }} {{ property.suffix }}
      </dd>
    </div>
    <div class="tw:grow"></div>
    <TwStandardIconButton
      v-if="property.help"
      class="tw:h-8! tw:w-8! tw:md:h-10 tw:md:w-10 tw:shrink-0"
      @click="openHelp"
    >
      <TwIcon :path="mdiHelp" class="tw:h-5! tw:w-5!" />
    </TwStandardIconButton>
    <TwBasicDialog v-if="property.help" v-model="helpOpen">
      <template #header>
        {{ t('about') }}
        {{ t(property.value) }}
      </template>
      {{ t(`help.${property.key}`) }}
    </TwBasicDialog>
  </div>
</template>

<script>
import { mdiHelp } from '@mdi/js'

export default {
  props: {
    property: {
      required: true,
      type: Object,
    },
    vehicle: {
      required: false,
      type: Object,
      default: () => ({}),
    },
  },
  setup() {
    const { t } = useI18n({ useScope: 'local' })
    return { t }
  },
  data: () => ({
    mdiHelp,
    helpOpen: false,
  }),
  computed: {
    content() {
      if (!this.vehicle || !this.property?.value) {
        return null
      }

      const data = this.property.value
        .split('.')
        .reduce((o, i) => (o ? o[i] : undefined), this.vehicle)

      if (data === undefined || data === null) {
        return null
      }

      if (this.property.condition === 'refDifferent') {
        const vehicleInfo = this.vehicle.properties?.vehicle
        return vehicleInfo && vehicleInfo.id === vehicleInfo.label ? null : data
      }

      if (this.property.condition === 'shortNameDifferent') {
        const route = this.vehicle.properties?.route
        return route && route.id === route.shortName ? null : data
      }

      return data
    },
  },
  methods: {
    openHelp() {
      this.helpOpen = true
    },
    format() {
      if (this.property.format === 'date') {
        return Intl.DateTimeFormat(this.$i18n.locale, {
          dateStyle: 'long',
          timeStyle: 'short',
        }).format(new Date(this.content * 1000))
      }

      if (this.property.format === 'enum') {
        return this.t(`enums.${this.property.key}.${this.content}`)
      }

      return this.content
    },
  },
}
</script>

<i18n>
{
   "en":{
      "about":"About ",
      "help":{
         "ref":"This is the internal identifier assigned by the agency for this vehicle. Under normal circumstances, the label represents the number displayed to the public on the vehicle while the ID is not displayed.",
         "tripId":"This is a unique identifier assigned for this trip. A single trip can be seen multiple times throughout the week, for example from Monday to Friday.",
         "scheduleRelationship":{
            "label":"Typically, a trip is planned in advance. But sometimes, when ridership requires it or for other reasons, agencies have to add a trip in between. A vehicle may also have no timetable (a metro system for example) or be cancelled for various reasons."
         },
         "currentStatus":{
            "label":"This is the status of the vehicle in relation to the stops. When a vehicle heads for a stop, it is “In transit to”. When approaching, it becomes “incoming”. Then at the stop, it is “Stopped at”."
         },
         "currentStopSequence":"This field represents the position of the vehicle in relation to the number of stops served by the trip. As the journey progresses and the vehicle approaches its final stop, this number increases.",
         "trip": {
          "serviceId": "This is an internal field to identify at what dates this trip is running."
         }
      }
   },
   "fr":{
      "about":"À propos de ",
      "help":{
         "ref":"Ceci est l'identifiant interne assigné par l'agence pour ce véhicule. Dans des circonstances normales, ce champ n'est pas visible pour les usagers de ce véhicule.",
         "tripId":"Il s'agit d'un identifiant unique attribué à ce voyage. Un même trajet peut être vu plusieurs fois au cours d'une semaine, par exemple du lundi au vendredi.",
         "scheduleRelationship":{
            "label":"En règle générale, un voyage est planifié. Mais parfois, lorsque l'achalandage l'exige ou d'autres raisons, il faut ajouter un voyage entre deux. Un véhicule peut aussi ne pas avoir d'horaire (un système de métro par exemple) ou bien être annulé pour diverses raisons."
         },
         "currentStatus":{
            "label":"Il s'agit du statut du véhicule en relation avec les arrêts. Lorsqu'un véhicule se dirige vers un arrêt, il affiche le statut « En déplacement ». En s'approchant, il devient « Arrive au prochain arrêt ». Puis à l'arrêt, il est « À l'arrêt »."
         },
         "currentStopSequence":"Ce champ représente la position du véhicule en relation au nombre d'arrêts desservis par le voyage. Plus que le voyage avance et que le véhicule s'approche de son arrêt final, ce chiffre augmente.",
         "trip": {
          "serviceId": "Ce champ interne identifie à quelles dates ce voyage circule."
         }
      }
   }
}
  </i18n>
