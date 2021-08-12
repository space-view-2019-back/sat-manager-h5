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
      <vc-navigation style="position: absolute; width:60px; height: 100px; z-index: 1000; top: 100px; right: 27%"
                     :options="navOptions"></vc-navigation>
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

import 'vue-cesium/lib/vc-navigation.css'
import TleModel from 'api/sat-satellite/TleModel'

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
      infoBox: true,
      scene3DOnly: true,
      logo: false,
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      czml: null,
      navOptions: {
        enableCompass: true,
        enableZoomControl: true,
        // enableZoomControl: {
        //   // 缩放比例
        //    zoomAmount: 2,
        //   // 用于在使用重置导航重置地图视图时设置默认视图控制。接受的值是经纬度{lng: number, lat: number, height: number}或者 rectangle{west: number,south: number,east: number,north: number}
        //   defaultResetView: {
        //     lng: 105, lat: 29.999999999999993, height: 19059568.497290563, heading: 360, pitch: -90, roll: 0
        //   },
        //   overrideCamera: false
        // },
        enableDistanceLegend: false,
        enableLocationBar: false,
        // enableLocationBar: {
        //   // 获取更精确的高程
        //   gridFileUrl: './statics/SampleData/WW15MGH.DAC'
        // },
        enableCompassOuterRing: true,
        enablePrintView: false,
        // enablePrintView: {
        //   // 是否添加 Credit
        //   showCredit: true,
        //   // 是否自动打印
        //   printAutomatically: false
        // },
        enableMyLocation: false
      }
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
      let result = await TleModel.getCzmlByCondition(satelliteIds)
      console.log(result)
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
