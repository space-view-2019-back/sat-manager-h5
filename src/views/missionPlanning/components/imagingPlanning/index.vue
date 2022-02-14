<template>
  <div class="imaging-main">
    <map-box :default-page-height="defaultPageHeight"></map-box>
  </div>
</template>
<script>
import mapBox from './MapBox.vue'
// import mapCesium from './mapCesium'
export default {
  name: 'ImagingPlanning',
  props: ['defaultPageHeight'],
  components: {
    mapBox
  }
}
</script>

<style>
.imaging-main {
  height: 100%;
  max-height: 100%;
}
</style>
