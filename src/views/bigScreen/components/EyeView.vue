<template>
  <div class="eye-viewer-container" v-show="isShow">
    <vc-viewer ref="vcViewer" v-bind="viewerOptions" @ready="ready">
      <!--加载天地图图层-->
      <vc-layer-imagery>
        <vc-provider-imagery-tianditu
          mapStyle="img_c"
          :token="tk"
        ></vc-provider-imagery-tianditu>
      </vc-layer-imagery>
      <vc-layer-imagery ref="layerText">
        <vc-provider-imagery-tianditu
          mapStyle="cia_c"
          :token="tk"
        ></vc-provider-imagery-tianditu>
      </vc-layer-imagery>
      <!--加载czml轨道 -->
      <vc-datasource-czml
        :czml="czml"
        :show="true"
        v-if="czml"
        @ready="czmlReady"
      ></vc-datasource-czml>
    </vc-viewer>
    <el-button type="text" @click="closeEyeViewer" icon="el-icon-close"></el-button>
  </div>
</template>

<script>
import 'vue-cesium/lib/vc-navigation.css'

let vm
export default {
  name: 'EyeView',
  props: {
    currentClickedCzml: {
      type: Array,
      default: () => {
        return null
      },
    },
    multiplier: {
      type: Number,
      default: () => {
        return 1.0
      },
    },
  },
  data() {
    return {
      viewer: null,
      isShow: false,
      viewerOptions: {
        animation: true,
        baseLayerPicker: false,
        infoBox: true,
        shouldAnimate: true,
        scene3DOnly: false,
        sceneModePicker: false,
        logo: false,
        sceneMode: 1,
        homeButton: false,
        timeline: true,
        infoBox: false,
      },
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      czml: null,
      camera: {
        position: null,
        orientation: null,
      },
    }
  },
  mounted() {
    vm = this
  },
  methods: {
    /**
     * cesium实例加载完成
     */
    ready(cesiumInstance) {
      const { Cesium, viewer } = cesiumInstance
      this.viewer = viewer
      viewer.scene.globe.depthTestAgainstTerrain = false
      viewer.scene.globe.enableLighting = true
    },
    /**
     * czml加载完成之后
     */
    czmlReady(e) {
      const selectedEntity = e.cesiumObject.entities.values[0]
      this.viewer.trackedEntity = selectedEntity
    },
    /**
     * 关闭鹰眼图
     */
    closeEyeViewer() {
      this.isShow = false
      this.czml = null
    },
  },
  watch: {
    currentClickedCzml: {
      handler: function (newValue) {
        if (newValue && newValue.length) {
          this.isShow = true
          this.czml = newValue
        } else {
          this.isShow = false
          this.czml = null
        }
      },
      deep: true,
    },
    multiplier: function (newValue) {
      this.viewer.clock.multiplier = newValue
    },
  },
}
</script>

<style lang="scss" scoped>
.eye-viewer-container {
  position: relative;
  border-radius: 5px;
  overflow: hidden;
  .el-button {
    position: absolute;
    top: 4px;
    right: 4px;
    margin: 0;
    padding: 0;
    font-size: 16px;
    color: rgba($color: #fff, $alpha: 0.5);
  }
}
</style>
