<template>
  <div class="viewer-container">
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
        :czml="currentCzml"
        @click="clickCzml"
        @clickout="clickCzmlOut"
        :show="true"
        v-if="currentCzml"
      ></vc-datasource-czml>
    </vc-viewer>
    <!-- 底部蒙版 -->
    <div class="bottom-mask"></div>
  </div>
</template>

<script>
import 'vue-cesium/lib/vc-navigation.css'
import TleModel from 'api/sat-basic/TleModel'
import cesiumUtil from 'utils/cesiumUtil'
import StationModel from 'api/sat-basic/StationModel'
import { cloneDeep } from 'lodash'
import store from 'store/store'
import { mapState } from 'vuex'

let vm
export default {
  components: {},
  name: 'EarthView',
  data() {
    return {
      viewer: null,
      viewerOptions: {
        animation: true,
        baseLayerPicker: false,
        infoBox: false,
        shouldAnimate: true,
        scene3DOnly: false,
        sceneModePicker: false,
        logo: false,
        homeButton: false,
        timeline: true,
      },
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      currentCzml: null,
    }
  },
  computed: {
    ...mapState({
      czml: (state) => state.monitorCenter.currentDblClickedCzml,
    }),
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
      this.initCzml()
    },
    /**
     * 初始化czml
     */
    initCzml() {
      if (this.czml && this.czml.length) {
        this.currentCzml = this.czml
      } else {
        this.currentCzml = this.$storageUtil.getLocalStorage('czml')
      }
    },
    /**
     * 点击czml
     */
    clickCzml(e) {},
    /**
     * 点击czml以外区域
     */
    clickCzmlOut() {},
  },
}
</script>

<style lang="scss" scoped>
.viewer-container {
  width: 100%;
  height: 100%;
  ::v-deep .cesium-viewer-toolbar {
    right: 300px;
    top: 96px;
  }
  ::v-deep .cesium-viewer-animationContainer {
    left: 448px;
    z-index: 4;
  }
  ::v-deep .cesium-timeline-main {
    left: 448px;
    width: calc(100% - 898px);
    z-index: 4;
  }
  .cesium-btns {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    top: 100px;
    right: 306px;
    width: 34px;
    height: 116px;
    padding: 5px 0px;
    background-color: rgba($color: #212837, $alpha: 0.8);
    border-radius: 17px;
    z-index: 3;
    .el-button {
      width: 24px;
      height: 24px;
      padding: 0;
      margin: 0;
      :hover {
        color: #18fefe;
      }
    }
    .station-btn {
      position: relative;
      width: 24px;
      height: 24px;
      .el-checkbox-group {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        position: absolute;
        left: -122px;
        width: 100px;
        overflow-x: auto;
        top: 0;
        border-radius: 4px;
        padding: 5px;
        background-color: rgba($color: #212837, $alpha: 0.8);
        ::v-deep .el-checkbox__inner {
          background-color: transparent;
        }
        ::v-deep .el-checkbox__label {
          color: #e5e5e5;
        }
        .is-checked {
          ::v-deep .el-checkbox__inner {
            background-color: #18fef0;
            border-color: #18fef0;
            &::after {
              border-color: #000;
            }
          }
        }
        ::v-deep .el-checkbox__input.is-checked + .el-checkbox__label {
          color: #18fef0;
        }
      }
      .triangle {
        position: absolute;
        left: -12px;
        top: 6px;
        width: 0;
        height: 0;
        border-top: 8px solid transparent;
        border-bottom: 8px solid transparent;
        border-left: 8px solid rgba($color: #212837, $alpha: 0.8);
      }
    }
    .icon {
      color: #fff;
      width: 23px;
      height: 23px;
      margin-right: 0px;
    }
    .isActive {
      color: #18fefe;
    }
  }
  .eye-view {
    position: absolute;
    width: 216px;
    height: 216px;
    z-index: 4;
    bottom: 40px;
    right: 298px;
  }
  .bottom-mask {
    position: absolute;
    pointer-events: none;
    bottom: 0;
    right: 0;
    width: 100vw;
    height: 232px;
    background: url('~@/assets/images/bigScreen/background-bottom.png') no-repeat 0;
    background-size: 100% 100%;
    z-index: 3;
  }
}
</style>
