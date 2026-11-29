<script setup>
import { useRegionsStore } from '~/stores/regions'

definePageMeta({
  middleware: 'load-data',
})

const { t } = useI18n({ useScope: 'local' })
const route = useRoute()
const regionsStore = useRegionsStore()

useHead(() => {
  const currentRegion = regionsStore.data[route.params.region] || {}
  return {
    title: t('map.seoTitle', { region: currentRegion.name }),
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
  <div class="tt-map-container tw:bg-neutral-99 tw:dark:bg-neutral-10">
    <div id="tt-map" class="no-twp"></div>
    <div
      class="tw:pointer-events-none tw:absolute tw:top-4 tw:left-1/2 tw:z-10 tw:-translate-x-1/2"
    >
      <transition
        enter-active-class="tw:transition tw:duration-300 tw:ease-out"
        enter-from-class="tw:opacity-0 tw:-translate-y-3"
        enter-to-class="tw:opacity-100 tw:translate-y-0"
        leave-active-class="tw:transition tw:duration-200 tw:ease-in"
        leave-from-class="tw:opacity-100 tw:translate-y-0"
        leave-to-class="tw:opacity-0 tw:-translate-y-3"
      >
        <div v-if="nextRegion" class="tw:pointer-events-auto">
          <NuxtLink
            :to="$localePath(`/regions/${nextRegion.slug}/map`)"
            class="tw:no-underline"
          >
            <TwFilledButton
              tag="div"
              with-icon
              class="tw:shadow-lg tw:whitespace-nowrap"
            >
              <TwIcon :path="mdiCity" class="tw:h-5 tw:w-5" />
              <span>
                {{ t('switchToRegion', { region: nextRegion.name }) }}
              </span>
            </TwFilledButton>
          </NuxtLink>
        </div>
      </transition>
    </div>
    <VehicleSheet v-if="selectedVehicle.id" :vehicle="selectedVehicle" />
    <VehicleSheetEmptyState v-else />
    <div
      ref="mapPopup"
      class="tw:-mb-2 tw:-mt-1 tw:flex tw:items-center tw:text-base tw:text-black"
    >
      <TwIcon
        v-if="selectedVehicle?.properties?.position?.bearing"
        :path="mdiNavigation"
        class="tw:mr-1"
        :style="{
          transform: `rotate(${selectedVehicle.properties.position.bearing}deg)`,
        }"
      />
      <span v-if="selectedVehicle.id">
        {{
          selectedVehicle.properties.vehicle.label ||
          selectedVehicle.properties.vehicle.id
        }}
      </span>
    </div>
  </div>
</template>

<script>
import { mdiCity, mdiNavigation } from '@mdi/js'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useAgenciesStore } from '~/stores/agencies'
import { useAppStore } from '~/stores/app'
import { useRegionsStore } from '~/stores/regions'
import { useVehiclesStore } from '~/stores/vehicles'

const defaultGeojsonShapeData = {
  type: 'Feature',
  properties: {},
  geometry: { type: 'LineString', coordinates: [] },
}

export default {
  name: 'PagesRegionMap',
  data: () => ({
    mdiCity,
    mdiNavigation,
    map: null,
    mapReady: false,
    mapStyleReady: false,
    baseSources: [],
    baseLayers: [],
    popup: null,
    nextRegion: null,
  }),
  computed: {
    mapStyle() {
      const config = useRuntimeConfig().public
      return {
        dark: config.mapboxStyleDark,
        light: config.mapboxStyleLight,
      }
    },
    mapAccessToken() {
      return useRuntimeConfig().public.mapboxAccessToken
    },
    backendHost() {
      return useRuntimeConfig().public.backendHost
    },
    regionSlug() {
      return this.$route.params.region
    },
    vehicleRequestUrl() {
      const query = this.$route.query
      if (query.vehicle) {
        return `/vehicles.geojson/${query.vehicle}`
      }
      if (query.ref && query.agency) {
        return `/agencies/${query.agency}/vehicles.geojson/${query.ref}`
      }
      return ''
    },
    agencies() {
      return useAgenciesStore().data
    },
    darkMode() {
      return useAppStore().darkMode
    },
    features() {
      return useVehiclesStore().features
    },
    selectedAgency() {
      return useAgenciesStore().selection
    },
    selectedVehicle() {
      return useVehiclesStore().selection
    },
    regionsData() {
      return useRegionsStore().data
    },
    currentRegion() {
      return this.regionsData[this.regionSlug] || {}
    },
    regionsBoxes() {
      const data = this.regionsData || {}
      const regions = Array.isArray(data) ? data : Object.values(data)
      const features = []

      regions.forEach((region) => {
        if (!region.mapBox) return
        try {
          const b = mapboxgl.LngLatBounds.convert(region.mapBox)
          features.push({
            type: 'Feature',
            properties: {
              slug: region.slug,
              name: region.name,
            },
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  b.getSouthWest().toArray(),
                  b.getSouthEast().toArray(),
                  b.getNorthEast().toArray(),
                  b.getNorthWest().toArray(),
                  b.getSouthWest().toArray(),
                ],
              ],
            },
          })
        } catch {
          // ignore invalid bounds
        }
      })

      return {
        type: 'FeatureCollection',
        features,
      }
    },
  },
  watch: {
    regionsData: {
      deep: true,
      handler() {
        if (
          this.map &&
          this.mapReady &&
          this.map.getSource('tt-regions-boxes')
        ) {
          this.map.getSource('tt-regions-boxes').setData(this.regionsBoxes)
        }
        this.checkNextRegion()
      },
    },
    agencies: {
      deep: true,
      handler(value) {
        if (!this.map || !this.mapReady) return

        Object.keys(value).forEach((agencySlug) => {
          // Create the source if it doesn't exist
          if (!this.map.getSource(this.getMapSourceId(agencySlug))) {
            this.addAgencyLayers(this.features[agencySlug], value[agencySlug])
          }
        })
      },
    },
    darkMode(value) {
      if (!this.mapReady) return

      this.switchBaseStyle(value ? this.mapStyle.dark : this.mapStyle.light)
    },
    features: {
      deep: true,
      handler(value) {
        if (!this.map || !this.mapReady) return

        Object.keys(value).forEach((agencySlug) => {
          const features = value[agencySlug]

          // If not valid GeoJSON
          if (
            !features.type ||
            !features.features ||
            typeof features.features !== 'object'
          ) {
            return
          }

          // If the source doesn't exist, create it
          if (!this.map.getSource(this.getMapSourceId(agencySlug))) {
            this.addAgencyLayers(features, this.agencies[agencySlug])
          } else {
            // Update the source data
            this.map
              .getSource(this.getMapSourceId(agencySlug))
              .setData(features)
          }
        })
      },
    },
  },
  beforeUnmount() {
    this.mapReady = false
    // Remove the map when destroying component
    if (!this.map) return
    this.map.off('move', this.checkNextRegion)
    this.map.off('moveend', this.checkNextRegion)
    this.map.remove()
    this.map = null
  },
  mounted() {
    mapboxgl.accessToken = this.mapAccessToken

    // Wait before creating the map, to ensure correct settings are loaded into Vue
    setTimeout(() => {
      this.createMap()

      // Handle deeplink and load single vehicle after map loading
      if (this.vehicleRequestUrl) {
        this.handleDeeplink(this.vehicleRequestUrl)
      }
    }, 500)
  },
  methods: {
    async handleDeeplink(url) {
      const vehiclesStore = useVehiclesStore()
      const agenciesStore = useAgenciesStore()
      let vehicleData
      try {
        const { data } = await this.$axios.get(url)
        vehicleData = data.data
      } catch {
        // Vehicle probably doesn't exist, load the map normally without a pre-selected vehicle
        // TODO: Warn user (with toast?)
        return
      }

      vehiclesStore.setSelection(vehicleData)
      agenciesStore.setSelectionById(vehicleData.properties.agencyId)

      if (!vehicleData.properties.isActive) {
        vehiclesStore.setWarning('vehicleInactive')
      }

      this.selectVehicle(vehicleData)

      // TODO: Warning when agency is inactive
    },
    addAgencyLayers(features, agency) {
      // Don't continue if map is not ready
      if (!this.mapReady || !this.mapStyleReady) {
        return
      }

      // Don't create a second source if it already exists
      if (this.map.getSource(this.getMapSourceId(agency.slug))) {
        return
      }

      // Don't create if the features or agency is undefined
      if (!features || !agency) {
        return
      }

      // Add map source
      this.map.addSource(this.getMapSourceId(agency.slug), {
        type: 'geojson',
        data: features,
      })
      // Add map layers
      this.map.addLayer({
        id: this.getMapLayerId(agency.slug),
        type: 'symbol',
        source: this.getMapSourceId(agency.slug),
        minzoom: 11,
        layout: {
          'icon-allow-overlap': true,
          'icon-anchor': 'bottom',
          'icon-image': [
            'concat',
            `tt-${agency.slug}-`,
            ['get', 'type', ['get', 'vehicle']],
          ],
        },
      })
      this.map.addLayer({
        id: `tt-circles-${agency.slug}`,
        type: 'circle',
        source: this.getMapSourceId(agency.slug),
        maxzoom: 11,
        paint: {
          'circle-radius': 5,
          'circle-stroke-color': agency.textColor,
          'circle-stroke-width': 0.5,
          'circle-color': agency.color,
        },
      })

      // Add map events
      this.map.on('click', this.getMapLayerId(agency.slug), (e) => {
        const vehiclesStore = useVehiclesStore()
        // Since Mapbox serialize object properties, we have to find the vehicle from the original data
        const originalVehicle = vehiclesStore.getVehicleById({
          agencySlug: agency.slug,
          vehicleId: e.features[0].id,
        })

        if (!originalVehicle) return

        vehiclesStore.setSelectionAndAgency(originalVehicle)
        this.selectVehicle(originalVehicle)
      })

      // Mouse events
      this.map.on('mouseenter', this.getMapLayerId(agency.slug), () => {
        this.map.getCanvas().style.cursor = 'pointer'
      })
      this.map.on('mouseleave', this.getMapLayerId(agency.slug), () => {
        this.map.getCanvas().style.cursor = ''
      })
    },
    createMap() {
      this.map = new mapboxgl.Map({
        container: 'tt-map',
        style: this.darkMode ? this.mapStyle.dark : this.mapStyle.light,
        bounds: this.currentRegion.mapBox || [
          [-85.9, 41.5],
          [-66.7, 49.7],
        ],
        attributionControl: false,
        dragRotate: false,
        language: 'auto',
        maxPitch: 0,
        pitchWithRotate: false,
      })
      this.map.addControl(new mapboxgl.AttributionControl(), 'bottom-left')
      this.map.addControl(
        new mapboxgl.GeolocateControl({
          positionOptions: {
            enableHighAccuracy: true,
          },
          trackUserLocation: true,
        }),
        'bottom-right',
      )
      this.map.addControl(
        new mapboxgl.NavigationControl({ showCompass: false }),
        'bottom-right',
      )

      this.map.on('move', this.checkNextRegion)
      this.map.on('moveend', this.checkNextRegion)

      this.map.on('styledata', () => {
        this.mapStyleReady = true

        // After a base style change (light to dark, dark to light)
        // Add the previous layers
        this.baseLayers.forEach((layer) => {
          // If the layer is still there, don't change it
          if (this.map.getLayer(layer.id)) return

          // If the source isn't there anymore, add it
          if (!this.map.getSource(layer.source)) {
            this.map.addSource(layer.source, {
              type: 'geojson',
              data: this.baseSources[layer.source],
            })
          }

          this.map.addLayer(layer)
        })

        this.baseSources = []
        this.baseLayers = []
      })

      this.map.on('load', () => {
        // console.log('Map ready!')
        this.mapReady = true

        // Add route shape source and layer
        this.map.addSource('tt-shape-source', {
          type: 'geojson',
          data: defaultGeojsonShapeData,
        })
        this.map.addLayer({
          id: 'tt-shape-line',
          type: 'line',
          source: 'tt-shape-source',
          filter: ['==', '$type', 'LineString'],
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#000000',
            'line-width': 3,
          },
        })
        this.map.addLayer({
          id: 'tt-shape-stops',
          type: 'circle',
          source: 'tt-shape-source',
          filter: ['==', '$type', 'Point'],
          paint: {
            // for the first element, have a larger circle-radius
            'circle-color': '#000000',
            'circle-radius': 5,
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
          },
        })

        // Add regions boxes source and layer
        this.map.addSource('tt-regions-boxes', {
          type: 'geojson',
          data: this.regionsBoxes,
          maxzoom: 24,
        })
        this.map.addLayer({
          id: 'tt-regions-boxes',
          type: 'fill',
          source: 'tt-regions-boxes',
          paint: {
            'fill-color': '#000000',
            'fill-opacity': 0,
          },
        })

        Object.keys(this.features).forEach((agencySlug) => {
          const agency = Object.values(this.agencies).find(
            ({ slug }) => slug === agencySlug,
          )
          if (agency) {
            this.addAgencyLayers(this.features[agencySlug], agency)
          }
        })

        if (this.selectedVehicle.id) {
          this.selectVehicle(this.selectedVehicle)
        }

        this.checkNextRegion()
      })
    },
    getMapSourceId(agencySlug) {
      return `tt-source-${agencySlug}`
    },
    getMapLayerId(agencySlug) {
      return `tt-layer-${agencySlug}`
    },
    selectVehicle(vehicle) {
      const leftPadding = window.innerWidth >= 768 ? 168 : 0
      const bottomPadding = window.innerWidth < 768 ? 160 : 0

      // Zoom only if map only is zoom < 12
      if (this.map.getZoom() < 12) {
        this.map.flyTo({
          center: vehicle.geometry.coordinates,
          zoom: 12,
          padding: {
            left: leftPadding,
            bottom: bottomPadding,
          },
        })
      } else {
        this.map.panTo(vehicle.geometry.coordinates, {
          offset: [leftPadding, -bottomPadding / 2],
        })
      }

      if (vehicle.properties.trip.shapeId) {
        // Remove shape while the new one download
        this.map.getSource('tt-shape-source').setData(defaultGeojsonShapeData)
        this.map
          .getSource('tt-shape-source')
          .setData(
            `${this.backendHost}/v2/agencies/${this.selectedAgency.slug}/shapes/${vehicle.properties.trip.shapeId}`,
          )

        const routeColor = (
          vehicle.properties.route.color ?? '#000000'
        ).toLowerCase()

        this.map.setPaintProperty(
          'tt-shape-line',
          'line-color',
          routeColor === '#ffffff'
            ? this.selectedAgency.color
            : (routeColor ?? '#000000'),
        )
        this.map.setPaintProperty(
          'tt-shape-stops',
          'circle-color',
          routeColor === '#ffffff'
            ? this.selectedAgency.color
            : (routeColor ?? '#000000'),
        )
        this.map.setPaintProperty(
          'tt-shape-stops',
          'circle-stroke-color',
          (vehicle.properties.route.textColor ?? '#ffffff').toLowerCase(),
        )
      } else {
        this.map.getSource('tt-shape-source').setData(defaultGeojsonShapeData)
      }

      if (!this.popup) {
        this.popup = new mapboxgl.Popup({
          offset: [0, -35],
          closeButton: false,
        })
      }

      this.popup
        .setLngLat(vehicle.geometry.coordinates)
        .setDOMContent(this.$refs.mapPopup)
        .addTo(this.map)
    },
    switchBaseStyle(to) {
      // Changing the base style will remove existing layers
      // Save them and add them after the style change
      this.map
        .getStyle()
        .layers.filter(({ id }) => {
          return id.includes('tt-')
        })
        .forEach((layer) => {
          this.baseLayers.push(layer)
        })

      this.baseLayers
        .map(({ source }) => {
          return source
        })
        .forEach((sourceId) => {
          this.baseSources[sourceId] = this.map.getSource(sourceId)._data
        })

      this.map.setStyle(to)
    },
    checkNextRegion() {
      if (
        !this.map ||
        !this.mapReady ||
        !this.map.getLayer('tt-regions-boxes')
      ) {
        return
      }

      const center = this.map.project(this.map.getCenter())
      const features = this.map.queryRenderedFeatures(center, {
        layers: ['tt-regions-boxes'],
      })

      const inCurrent = features.some(
        (f) => f.properties.slug === this.regionSlug,
      )
      const nextFeature = features.find(
        (f) => f.properties.slug !== this.regionSlug,
      )

      if (nextFeature && !inCurrent) {
        this.nextRegion = this.regionsData[nextFeature.properties.slug] || {
          slug: nextFeature.properties.slug,
          name: nextFeature.properties.name,
        }
      } else {
        this.nextRegion = null
      }
    },
  },
}
</script>

<i18n>
{
  "en": {
    "switchToRegion": "Switch to {region}"
  },
  "fr": {
    "switchToRegion": "Basculer vers {region}"
  }
}
</i18n>

<style>
/* TODO: remove height of alert if present */
#tt-map {
  height: 100dvh;
  width: 100%;
}
.tt-map-container {
  position: relative;
  height: 100dvh;
  width: 100%;
}
@media (width < 48rem) {
  .mapboxgl-ctrl-bottom-left,
  .mapboxgl-ctrl-bottom-right {
    margin-bottom: calc(var(--tw-spacing) * 22) !important;
  }
  .tt-map-container {
    height: calc(100dvh - 8rem);
    overflow: hidden;
  }
  #tt-map {
    height: 100%;
  }
}
@media (width >= 48rem) {
  .mapboxgl-ctrl:has(.mapboxgl-ctrl-logo) {
    position: absolute;
    bottom: 1.5rem;
  }
}

/* For these styles that would otherwise be overriden by TailwindCSS */
.mapboxgl-popup-tip {
  border: 10px solid transparent !important;
  border-bottom: none !important;
  border-top-color: #fff !important;
}

.mapboxgl-popup-content {
  padding: 8px 10px !important;
}
</style>
