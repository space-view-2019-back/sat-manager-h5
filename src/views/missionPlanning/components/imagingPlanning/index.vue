<template>
  <div class="imaging-main">
    <map-box></map-box>
  </div>
</template>
<script>
import mapBox from './MapBox.vue'
export default {
  name: 'ImagingPlanning',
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
