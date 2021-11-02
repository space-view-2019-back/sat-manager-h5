<template>
  <div class="imaging-main">
    <map-cesium :default-page-height="defaultPageHeight"></map-cesium>
  </div>
</template>
<script>
// import mapBox from './MapBox.vue'
import mapCesium from './mapCesium'
export default {
  name: 'ImagingPlanning',
  props: ['defaultPageHeight'],
  components: {
    mapCesium
  }
}
</script>

<style>
.imaging-main {
  height: 100%;
  max-height: 100%;
}
</style>
