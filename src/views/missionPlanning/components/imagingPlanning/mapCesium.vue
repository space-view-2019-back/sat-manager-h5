<template>
  <div class="map-cesium">
    <!--    <div class="btn">-->
    <!--      <button class="btn_01">初始化</button>-->
    <!--      <button class="btn_02">开始飞行</button>-->
    <!--      <button class="btn_03">暂停飞行</button>-->
    <!--      <button class="btn_04">向前飞行</button>-->
    <!--      <button class="btn_05">向后飞行</button>-->
    <!--      <button class="btn_06">加速</button>-->
    <!--      <button class="btn_07">清除</button>-->
    <!--    </div>-->
    <div id="formContainer" class="form-container" v-if="show">
      <el-form
        :model="form"
        label-position="left"
        label-width="140px"
        size="mini"
      >
        <el-form-item label="夹角1">
          <el-slider
            v-model="form.angle1"
            :max="90"
            :min="0"
            :show-tooltip="true"
            @input="(val) => setData(val, 'angle1')"
          ></el-slider>
        </el-form-item>
        <el-form-item label="夹角2">
          <el-slider
            v-model="form.angle2"
            :max="90"
            :min="0"
            :show-tooltip="true"
            @input="(val) => setData(val, 'angle2')"
          ></el-slider>
        </el-form-item>
        <el-form-item label="Heading">
          <el-slider
            v-model="form.heading"
            :max="360"
            :min="0"
            :show-tooltip="true"
            @input="(val) => setData(val, 'heading')"
          ></el-slider>
        </el-form-item>
        <el-form-item label="roll">
          <el-slider
            v-model="form.roll"
            :max="360"
            :min="0"
            :show-tooltip="true"
            @input="(val) => setData(val, 'roll')"
          ></el-slider>
        </el-form-item>
        <el-form-item label="pitch">
          <el-slider
            v-model="form.pitch"
            :max="360"
            :min="0"
            :show-tooltip="true"
            @input="(val) => setData(val, 'pitch')"
          ></el-slider>
        </el-form-item>
      </el-form>
    </div>
    <div id="cesiumContainer" class="fullSize"></div>
    <el-tooltip effect="dark" :content="isOpen ? '收缩表格' : '展开表格'" class="map-table-view-open" placement="top-end">
      <el-button
        type="text"
        class="change-width"
        @click="isOpen = !isOpen"
        :icon="isOpen ? 'el-icon-caret-top' : 'el-icon-caret-bottom'"
      />
    </el-tooltip>
    <div class="map-table-view" :class="{'is-open': isOpen}">
      <tags></tags>
    </div>
  </div>
</template>

<script>
// import * as Cesium from 'cesium/Source/Cesium.js'
import Ready from './plugin/ready'
import SatelliteTransit from './plugin/satelliteTransit'
import Tags from './Tags'
import { mapGetters } from 'vuex'

export default {
  name: 'mapCesium',
  mounted () {
    const that = this
    const read = new Ready()
    read.load('A', () => {
      // 定位到中国上方
      Cesium.Camera.DEFAULT_VIEW_RECTANGLE = Cesium.Rectangle.fromDegrees(
        75.0, // 东
        0.0, // 南
        140.0, // 西
        60.0 // 北
      )
      let url =
        'https://webst02.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}'
      const viewer = new Cesium.Viewer('cesiumContainer', {
        shouldAnimate: true,
        baseLayerPicker: false,
        // 设置地图
        imageryProvider: new Cesium.UrlTemplateImageryProvider({
          url
        })
      })
      const sat = new SatelliteTransit(viewer)
      that.sat = sat
      sat.initST()
      // 手动点击
      // const d1 = document.getElementsByClassName('btn_01')[0]
      // d1.addEventListener('click', function () {
      //   sat.initST()
      // })
    })
    // window.viewer.camera.flyHome(0)
  },
  components: {
    Tags
  },
  data () {
    return {
      form: {
        angle1: 20,
        angle2: 20
      },
      show: this.tipShow,
      satellite: null,
      isOpen: true
    }
  },
  computed: {
    ...mapGetters(['tipShow'])
  },
  watch: {
    tipShow (newData) {
      if (newData.show) {
        const { heading = 0, roll = 0, pitch = 0, angle1 = 0, angle2 = 0 } = this.sat.satelliteCoverageSimulationMap[newData.satellite]
        this.form = {
          heading,
          roll,
          pitch,
          angle1,
          angle2
        }
        this.satellite = newData.satellite
      }
      this.show = newData.show
    }
  },
  methods: {
    setData (value, title) {
      if (this.sat && this.satellite !== null) {
        this.sat.satelliteCoverageSimulationMap[this.satellite][title] = value
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.map-cesium {
  width: 100%;
  height: calc(100% - 116px);
  position: relative;

  #cesiumContainer {
    width: 100%;
    height: 100%;
  }

  .btn {
    position: absolute;
    z-index: 9999;
  }

  .form-container {
    position: absolute;
    left: 10px;
    top: 10px;
    padding: 10px 15px;
    border-radius: 4px;
    border: 1px solid rgba(128, 128, 128, 0.5);
    background-color: rgba(0, 0, 0, .2);
    //box-shadow: 0 3px 14px rgb(128 128 128 / 50%);
    width: 380px;
    z-index: 999;

    /deep/ .el-form-item__label {
      color: #ffffff;
    }
  }
  .is-open {
    height: auto!important;
    padding: 20px!important;
  }
  .map-table-view-open {
    position: absolute;
    top: 0;
    right: 180px;
    font-size: 48px;
    z-index: 9989;
  }
  .map-table-view {
    height: 0;
    overflow: hidden;
    position: absolute;
    top: 20px;
    right: 60px;
    padding: 0;
    transition: .3s;
    z-index: 999;
    background-color: rgba(255, 255, 255, 0.5);
    box-shadow: 0 0 50px 2px rgba(0, 0, 0, 0.3);
    width: 520px;
  }
}

/deep/ .cesium-viewer-bottom {
  display: none !important;
}
</style>
