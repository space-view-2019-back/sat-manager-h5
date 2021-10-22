<template>
  <div class="map-cesium">
    <!--    <div class="btn">-->
    <!--      <button class="btn_07">清除</button>-->
    <!--    </div>-->
    <div v-if="show" id="formContainer" class="form-container">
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
            @input="(val) => setData1(val, 'heading')"
          ></el-slider>
        </el-form-item>
        <el-form-item label="roll">
          <el-slider
            v-model="form.roll"
            :max="360"
            :min="0"
            :show-tooltip="true"
            @input="(val) => setData1(val, 'roll')"
          ></el-slider>
        </el-form-item>
        <el-form-item label="pitch">
          <el-slider
            v-model="form.pitch"
            :max="360"
            :min="0"
            :show-tooltip="true"
            @input="(val) => setData1(val, 'pitch')"
          ></el-slider>
        </el-form-item>
      </el-form>
    </div>
    <cesiumDrawViewer ref='marker'></cesiumDrawViewer>
    <div id="cesiumContainer" class="fullSize" :key="componentsKey"></div>
    <el-tooltip :content="isOpen ? '收缩表格' : '展开表格'" class="map-table-view-open" effect="dark" placement="top-end">
      <el-button
        :icon="isOpen ? 'el-icon-caret-top' : 'el-icon-caret-bottom'"
        class="change-width"
        type="text"
        @click="isOpen = !isOpen"
      />
    </el-tooltip>
    <div :class="{'is-open': isOpen}" class="map-table-view">
      <tags @deleteResult="deleteResult" @remove="remove" @removeOne="removeOne"></tags>
    </div>
  </div>
</template>

<script>
// import * as Cesium from 'cesium'
import Ready from './plugin/ready'
import SatelliteTransit from './plugin/satelliteTransit'
import Tags from './Tags'
import { mapGetters } from 'vuex'
import GraphicManager from './plugin/GraphicManager'
import { CesiumPolygon } from './plugin/Graphic'
import cesiumDrawViewer from './cesiumDrawViewer'
import moment from 'moment'
import store from 'store/store'
import { cloneDeep } from 'lodash'

let graphicManager = null
export default {
  name: 'mapCesium',
  mounted () {
    console.log(this.$router)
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
      // 加载高德地图
      let url =
        'https://webst02.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}'
      const viewer = new Cesium.Viewer('cesiumContainer', {
        shouldAnimate: true,
        geocoder: false,
        navigationHelpButton: false,
        baseLayerPicker: false,
        // 设置地图
        imageryProvider: new Cesium.UrlTemplateImageryProvider({
          url
        })
      })
      window.viewer = viewer
      that.$nextTick(() => that.$refs.marker?.init(viewer))
      viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
        url: 'http://webst02.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=8',
        layer: 'tdtAnnoLayer',
        style: 'default',
        format: 'image/jpeg',
        tileMatrixSetID: 'GoogleMapsCompatible'
      }))
      // 禁止双击zoom
      viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
        Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK
      )
      viewer.scene.postProcessStages.fxaa.enabled = false
      graphicManager = new GraphicManager(viewer)
      // 几何图形要依附于模型必须开启depthTestAgainstTerrain
      viewer.scene.globe.depthTestAgainstTerrain = true
      const sat = new SatelliteTransit(viewer)
      that.sat = sat
      sat.initST()
      try {
        // 做个延时，不然在下午5点后回显图形会出现蜜汁错误
        setTimeout(() => {
          that.viewLocalCesium()
          that.viewLocalResult()
        }, 1500)
      } catch (e) {
        console.log(e)
      }
      // 时间轴执行完后停止（LOOP_STOP为循环，UNBOUNDED为继续读秒）
      viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP
      // let utc = Cesium.JulianDate.fromDate(new Date('2019/10/04 09:00:00')) // UTC
      viewer.scene.globe.enableLighting = true
      // viewer.clockViewModel.currentTime = Cesium.JulianDate.addHours(utc, 8, new Cesium.JulianDate())//北京时间=UTC+8=GMT+8
      window.viewer.camera.flyHome(0)
    })
  },
  components: {
    Tags,
    cesiumDrawViewer
  },
  data () {
    return {
      form: {
        angle1: 20,
        angle2: 20
      },
      show: this.tipShow,
      satellite: null,
      isOpen: true,
      winPos: {
        x: 0,
        y: 0
      },
      markerManager: null,
      componentsKey: this.$fun.getUUID()
    }
  },
  computed: {
    ...mapGetters(['tipShow', 'geoJsonList', 'resultList'])
  },
  watch: {
    tipShow (newData) {
      const satelliteInfo = this.sat.satelliteCoverageSimulationMap[newData.satellite] || null
      if (newData.show && satelliteInfo) {
        const {
          heading = 0,
          roll = 0,
          pitch = 0,
          angle1 = 0,
          angle2 = 0
        } = satelliteInfo
        this.form = {
          heading,
          roll,
          pitch,
          angle1,
          angle2
        }
        this.satellite = newData.satellite
      }
      if (newData.show && !satelliteInfo) {
        this.show = false
      } else {
        this.show = newData.show
      }
    },
    // 分享完成返回的数据
    geoJsonList (newData = []) {
      if (newData.length > 0) {
        // const { startArea, visibleArea, endArea } = newData[0]
        // const obj = {
        //   name: '开始可视',
        //   data: startArea
        // }
        // const obj1 = {
        //   name: '结束可视',
        //   data: endArea
        // }
        // const obj2 = {
        //   name: '可视范围',
        //   data: visibleArea
        // }
        // const arr = [obj, obj1, obj2]
        // arr.forEach(v => {})
        const features1 = newData[0].startAreaGeoJson.features[0]
        const features2 = newData[0].visibleAreaGeoJson.features[0]
        const features3 = newData[0].endAreaGeoJson.features[0]
        const features = [features1, features2, features3]
        // this.$refs.marker.viewLocalCesium(features)
        // viewImport
        this.$refs.marker.viewImport(features)
        this.getResult()
      }
    }
  },
  methods: {
    // 获取结果
    getResult () {
      const managers = this.$refs.marker.getResult()
      const arr = []
      const createTime = moment().format('YYYY-MM-DD HH:mm:ss')
      // for (let m of managers) {
      //   arr.push(m.toGeoJson())
      // }
      managers.forEach((value, key) => {
        const index = this.resultList.map(v => v.id).indexOf(key)
        if (index < 0) {
          const data = []
          value.forEach(v => {
            data.push(v?.toGeoJson())
          })
          const obj = {
            id: key,
            data,
            createTime
          }
          arr.push(obj)
        }
      })
      const newDarr = [...this.resultList, ...arr]
      store.dispatch('imagingPlanning/setResultList', newDarr)
    },
    // 删除结果
    deleteResult (ids = []) {
      ids.forEach(id => {
        const index = this.resultList.map(v => v.id).indexOf(id)
        if (index > -1) {
          this.resultList.splice(index, 1)
        }
      })
      this.$refs.marker.deleteResult(ids)
      store.dispatch('imagingPlanning/setResultList', this.resultList)
    },
    // 回显分析结果
    viewLocalResult () {
      const data = cloneDeep(this.resultList)
      const features = data.map(item => item.data)
      features.forEach((item, index) => {
        const id = data[index]?.id
        this.$refs.marker?.viewImport(item, id)
      })
    },
    // 回显目标
    viewLocalCesium () {
      // 回显目标
      const data = JSON.parse(localStorage.getItem('targetTable')) || []
      const features = []
      data.forEach((v, index) => {
        const {
          id,
          createTime,
          data = []
        } = v
        const obj = {
          id,
          createTime,
          data
        }
        features.push(obj)
      })
      this.$refs.marker?.viewLocalCesium(features)
    },
    setData (value, title) {
      if (this.sat && this.satellite !== null) {
        this.sat.satelliteCoverageSimulationMap[this.satellite][title] = value
      }
    },
    setData1 (value, title) {
      if (this.sat && this.satellite !== null) {
        this.sat.satelliteCoverageSimulationMap[this.satellite][title] = Cesium.Math.toRadians(value)
      }
    },
    remove () {
      this.$refs.marker.removeAll()
    },
    removeOne (data) {
      this.$refs.marker.removeOne(data)
    },
    edit () {
      this.sat.noEdit = false
      // graphicManager.heightReference = this.graphicHeight
      const option = CesiumPolygon.defaultStyle
      option.outline = true
      option.outlineColor = Cesium.Color.fromCssColorString(
        'rgba(247,224,32,1)'
      )
      // option.outlineWidth = parseInt(this.outlineWidth)
      // option.color = Cesium.Color.fromCssColorString(this.polygonColor);
      graphicManager.material = Cesium.Color.fromCssColorString(
        'rgba(247,224,32,0.5)'
      )
      graphicManager.style = option
      graphicManager.createPolygon()
    }
  },
  beforeDestroy () {
    // 销毁单例模式
    graphicManager.destroyClass()
  }
}
</script>

<style lang="scss" scoped>
.map-cesium {
  width: 100%;
  height: calc(100% - 110px);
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
    top: 5px;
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
    height: auto !important;
    padding: 20px !important;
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
    background-color: rgba(255, 255, 255, 1);
    box-shadow: 0 0 50px 2px rgba(0, 0, 0, 0.3);
    width: 520px;
  }
}

/deep/ .cesium-viewer-bottom {
  display: none !important;
}
/deep/ .cesium-viewer-toolbar {
  right: 620px;
  display: flex;
  flex-direction: column;
  top: 20px;
}
</style>
