<template>
  <div id="container">
    <vc-viewer class="viewer"
               :animation="option.animation"
               :timeline="option.timeline"
               :shouldAnimate="option.shouldAnimate"
               :logo="option.logo"
               @ready="onViewerReady"
               @LEFT_DOUBLE_CLICK="onDoubleClickLeft">
      <vc-datasource-czml v-if="czml"
                          :czml="czml"
                          :show="true"
                          @dblclick="dblclick"
                          @click="click"/>

      <vc-entity v-for="(station,index) in stations"
                 :key="index"
                 :position="station.position"
                 :description="station.name">
        <vc-graphics-point :color="station.pointColor"
                           :pixelSize="9"/>
        <vc-graphics-label font="18px sans-serif"
                           :text="station.name"
                           :fillColor="station.labelColor"
                           :pixelOffset="JSON.parse(station.labelOffset)"/>
      </vc-entity>

    </vc-viewer>
  </div>
</template>
<script>
import CesiumModel from 'api/CesiumModel'

export default {
  props: {
    /**
     * 地面站point
     * {position:{lng:82.86,lat:44.56},name:'精河站',pointColor:‘#FFFF00’,labelColor:'white',labelOffset:'{"x":0,"y":20}'}
     */
    stations: {
      type: Array
    },
    childList: {
      type: Object
    }
  },
  data () {
    return {
      viewer: '',
      option: {
        animation: false, /* 时间流速调节 */
        timeline: false, /* 时间线 */
        shouldAnimate: true, /* 自动流动时间 */
        logo: false/* 显示默认logo */

      },
      czml: '',
      list: this.childList,
      cesiumInstance: null

    }
  },
  mounted () {
    // this.getCzmlData()
    this.test()
  },
  methods: {
    test (e) {
      // this.cesiumInstance = e
    },
    dblclick (e) {
      console.log(e)
    },
    click (e) {
      console.log(e)
    },
    async getCzmlData (cesiumInstance) {
      let result = await CesiumModel.getAllCzmlData()
      this.czml = result.data
      // console.log(cesiumInstance)
    },
    onViewerReady (cesiumInstance) {
      const {
        Cesium,
        viewer
      } = cesiumInstance
      this.cesiumInstance = cesiumInstance
      /* 先切换时间流速为real-time，下一步再切换回来，用于解决czml显示不全的bug */
      viewer.clock.clockStep = Cesium.ClockStep.SYSTEM_CLOCK
      /* 默认时间流速为20倍 */
      // viewer.clock.multiplier = 20
      /* 地球影像图层类型 */
      // 加载影像底图

      let layer = new Cesium.WebMapTileServiceImageryProvider({
        url: 'http://t0.tianditu.gov.cn/img_w/wmts?tk=728c22a8c913c085ad0c45cf8a1c6701',
        layer: 'img',
        style: 'default',
        tileMatrixSetID: 'w',
        format: 'tiles',
        maximumLevel: 18
      })
      viewer.imageryLayers.addImageryProvider(layer)
      // 加载影像注记
      const layer1 = new Cesium.WebMapTileServiceImageryProvider({
        url: 'http://t0.tianditu.gov.cn/cia_w/wmts?tk=728c22a8c913c085ad0c45cf8a1c6701',
        layer: 'cia',
        style: 'default',
        tileMatrixSetID: 'w',
        format: 'tiles',
        maximumLevel: 18
      })
      viewer.imageryLayers.addImageryProvider(layer1)
      /* 设置时间日期格式化处理函数 */
      // viewer.animation.viewModel.dateFormatter = this.localeDateTimeFormatter
      // viewer.animation.viewModel.timeFormatter = this.localeTimeFormatter
      // 禁止默认行为
      // viewer.scene.screenSpaceCameraController.enableRotate = false;
      // viewer.scene.screenSpaceCameraController.enableTranslate = false;
      // viewer.scene.screenSpaceCameraController.enableZoom = false;
      // viewer.scene.screenSpaceCameraController.enableTilt = false;
      // viewer.scene.screenSpaceCameraController.enableLook = false;
      // 背景色透明
      viewer.scene.skyBox.show = false
      viewer.scene.backgroundColor = new Cesium.Color(0.0, 0.0, 0.0, 0.0)
    },
    /**
     * 时间日期格式化函数，用于将界面左下角Clock显示的时间本地化，代码显示报错不用管，实际不报错
     */
    localeDateTimeFormatter (datetime, viewModel, ignoredate) {
      // eslint-disable-next-line no-undef
      let julianDT = new Cesium.JulianDate()
      // eslint-disable-next-line no-undef
      Cesium.JulianDate.addHours(datetime, 8, julianDT)
      // eslint-disable-next-line no-undef
      let gregorianDT = Cesium.JulianDate.toGregorianDate(julianDT)
      let objDT
      if (ignoredate) {
        objDT = ''
      } else {
        objDT = new Date(gregorianDT.year, gregorianDT.month - 1, gregorianDT.day)
        objDT = gregorianDT.year + '年' + objDT.toLocaleString('zh-cn', { month: 'short' }) + gregorianDT.day + '日'
        if (viewModel || gregorianDT.hour + gregorianDT.minute === 0) {
          return objDT
        }
        objDT += ' '
      }
      // eslint-disable-next-line no-undef
      return objDT + Cesium.sprintf('%02d:%02d:%02d', gregorianDT.hour, gregorianDT.minute, gregorianDT.second)
    },
    localeTimeFormatter (time, viewModel) {
      return this.localeDateTimeFormatter(time, viewModel, true)
    },

    /**
     * vc-viewer鼠标左键双击事件
     */
    onDoubleClickLeft (param) {
      this.animation = !this.animation
    }
  },
  watch: {
    list: {
      handler (val) {
        if (!val) {
          debugger
          console.log(this.cesiumInstance)
          console.log(val)
        }
      },
      immediate: true

    }
  }
}
</script>
<style lang="less" scoped>
#container {
  width: 30%;
  height: 30%;
  background-color: yellow;
  position: absolute;
  left: 30%;
  top: 20%;
  z-index: 1000;
}
</style>
