<template>
  <div id="demand-management">
    <mapView></mapView>
  </div>
</template>

<script>
import MapView from 'views/demandManagement/components/MapView'
export default {
  components: {
    MapView
  },
  data () {
    return {}
  }
}
</script>

<style scoped>
#demand-management {
  height: 100%;
}
</style>
