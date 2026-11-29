<template>
  <div class="tw:space-y-2">
    <TwLink
      v-for="link in vehicle.properties?.links"
      :key="link"
      :link-id="link"
      :vehicle="vehicle"
    />
  </div>
</template>

<script>
import { useVehiclesStore } from '~/stores/vehicles'

export default {
  computed: {
    vehicle() {
      return useVehiclesStore().selection
    },
  },
}
</script>
