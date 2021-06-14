<template>
  <div class="viewer-container">
    <vc-viewer
      ref="vcViewer"
      :animation="animation"
      :baseLayerPicker="baseLayerPicker"
      :timeline="timeline"
      :infoBox="infoBox"
      :should-animate="shouldAnimate"
      :scene3DOnly="scene3DOnly"
      :logo="logo"
      :homeButton="homeButton"
      @ready="ready"
    >
      <!--加载天地图图层-->
      <vc-layer-imagery>
        <vc-provider-imagery-tianditu mapStyle="img_c" :token="tk"></vc-provider-imagery-tianditu>
      </vc-layer-imagery>
      <vc-layer-imagery ref="layerText">
        <vc-provider-imagery-tianditu mapStyle="cia_c" :token="tk"></vc-provider-imagery-tianditu>
      </vc-layer-imagery>

      <!--加载czml轨道-->
      <vc-datasource-czml
        :czml=czml
        :show="true"
        v-if="czml"
      ></vc-datasource-czml>
    </vc-viewer>
  </div>
</template>

<script>

import SatelliteModel from 'api/sat_satellite/SatelliteModel'

export default {
  name: 'EarthView',
  props: {
    subscribeSatelliteIds: {
      type: Array
    }
  },
  data () {
    return {
      homeButton: false,
      animation: false,
      shouldAnimate: true,
      timeline: false,
      baseLayerPicker: false,
      fullscreenButton: false,
      infoBox: false,
      scene3DOnly: true,
      logo: false,
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      czml: null
    }
  },
  mounted () {
  },
  methods: {
    ready (cesiumInstance) {
      const { viewer } = cesiumInstance
      viewer.scene.globe.depthTestAgainstTerrain = true
      viewer.scene.globe.enableLighting = true
      // viewer.scene.skyBox.show = false
      // viewer.scene.backgroundColor = new Cesium.Color(0.17, 0.64, 1.08, 0.0)
      // viewer.scene.backgroundColor = Cesium.Color.DARKSLATEGREY
    },
    async getCzmlData (satelliteIds) {
      let result = await SatelliteModel.getLatestCZMLBySatelliteId(satelliteIds)
      this.czml = result.data
    }
  },
  watch: {
    subscribeSatelliteIds: {
      deep: true,
      handler: function (val) {
        this.getCzmlData(val)
      }
    }
  }
}
</script>

<style scoped>
.viewer-container {
  width: 100%;
  height: 100%;
}
</style>
