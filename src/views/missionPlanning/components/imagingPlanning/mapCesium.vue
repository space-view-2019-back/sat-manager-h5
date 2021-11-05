<template>
  <div :class="isOpen ? 'close-table' : 'open-table'" :style="checkStyle" class="map-cesium">
    <!--    <div class="btn">-->
    <!--      <button class="btn_07">清除</button>-->
    <!--    </div>-->
    <div v-if="show" id="formContainer" :class="isShrink ? '' : 'form-item-box-close'" class="form-container">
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
    <cesiumDrawViewer ref='marker' :is-open="isOpen" @setOPen="setOPen"></cesiumDrawViewer>
    <div id="cesiumContainer" :key="componentsKey" class="fullSize"></div>
    <div class="map-item">
      <div :class="isShrink ? 'map-item-box-close' : ''" class="map-item-box">
        <div class="div-item item-header">
          显示设置
        </div>
        <div class="div-item">
          <div class="div-item-title">底图</div>
          <div class="div-item-content">
            <el-radio-group v-model="map" @change="changMap">
              <el-radio label="TDL_YX">天地图影像</el-radio>
              <el-radio label="TDT_SL">天地图矢量</el-radio>
            </el-radio-group>
          </div>
        </div>
        <div class="div-item">
          <div class="div-item-title">晨昏</div>
          <div class="div-item-content">
            <el-checkbox v-model="night" @change="setNight">晨昏</el-checkbox>
          </div>
        </div>
        <div class="div-item">
          <div class="div-item-title">中国行政区域</div>
          <div class="div-item-content">
            <el-checkbox v-model="division" @change="setDivision">行政区域</el-checkbox>
          </div>
        </div>
      </div>
      <div class="item-shrink" @click="isShrink=!isShrink"> {{ isShrink ? '展开配置栏' : '收缩配置栏' }}</div>
    </div>
    <div class="map-table-view">
      <tags @deleteResult="deleteResult" @remove="remove" @removeOne="removeOne"></tags>
    </div>
    <!-- 比例尺面板 -->
    <div class="scale-container">
      <div class="scale-label">{{ distanceLabel || '范围过大' }}</div>
      <div
        v-if="barWidth"
        :style="{ width: barWidth + 'px' }"
        class="scale-bar"
      ></div>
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
// import moment from 'moment'
import store from 'store/store'
import { cloneDeep } from 'lodash'
// import moment from 'moment'

let graphicManager = null
let Cesium = null
export default {
  name: 'mapCesium',
  props: ['defaultPageHeight'],
  mounted () {
    const that = this
    const read = new Ready()
    read.load('A', () => {
      Cesium = window.Cesium
      // 定位到中国上方
      Cesium.Camera.DEFAULT_VIEW_RECTANGLE = Cesium.Rectangle.fromDegrees(
        75.0, // 东
        0.0, // 南
        140.0, // 西
        60.0 // 北
      )
      this.TDL_YX = new Cesium.WebMapTileServiceImageryProvider({
        url: 'http://{s}.tianditu.gov.cn/img_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=img&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk=' + this.tk,
        layer: 'img',
        style: 'default',
        format: 'tiles',
        tileMatrixSetID: 'w',
        subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
        credit: new Cesium.Credit('天地图影像'),
        maximumLevel: 18
      })
      // 天地图矢量
      this.TDT_SL = new Cesium.WebMapTileServiceImageryProvider({
        url: 'http://{s}.tianditu.gov.cn/vec_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=vec&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk=' + this.tk,
        layer: 'vec',
        style: 'default',
        format: 'tiles',
        tileMatrixSetID: 'w',
        subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
        credit: new Cesium.Credit('天地图矢量'),
        maximumLevel: 18
      })
      // 加载高德地图 GD_TD
      // this.GD_TD = new Cesium.UrlTemplateImageryProvider({
      //   url: 'https://webst02.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}'
      // })
      const viewer = new Cesium.Viewer('cesiumContainer', {
        shouldAnimate: true,
        geocoder: false,
        navigationHelpButton: false,
        baseLayerPicker: false,
        // 设置地图
        imageryProvider: this.TDL_YX
      })
      that.$nextTick(() => that.$refs.marker?.init(viewer))

      // 添加地图
      // viewer.imageryLayers.addImageryProvider(this.TDL_YX)
      viewer.imageryLayers.addImageryProvider(this.TDT_SL)
      // viewer.imageryLayers.addImageryProvider(this.GD_TD)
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
      window.viewer = this.viewer = viewer
      // 场景变化监听事件
      viewer.scene.postRender.addEventListener(function () {
        that.cesiumScale()
      })
      // viewer.scene.globe.depthTestAgainstTerrain = true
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
      isOpen: false,
      winPos: {
        x: 0,
        y: 0
      },
      markerManager: null,
      componentsKey: this.$fun.getUUID(),
      tk: '436ce7e50d27eede2f2929307e6b33c0', // 天地图token
      TDL_YX: null, // 天地图影响
      GD_TD: null, // 高德地图
      TDT_SL: null,
      distanceLabel: null,
      barWidth: null,
      viewer: null,
      startTime: null,
      endTime: null,
      duration: null,
      night: true,
      map: 'TDT_SL',
      provinceData: null,
      division: false,
      isShrink: false
    }
  },
  computed: {
    ...mapGetters(['tipShow', 'geoJsonList', 'resultList']),
    checkStyle () {
      return {
        '--check-height': this.defaultPageHeight + 'px'
      }
    }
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
    // 分析完成返回的数据
    geoJsonList (newData = []) {
      console.log(newData)
      if (newData.length > 0) {
        const {
          startTime,
          endTime,
          duration
        } = newData[0][0]
        // const data = newData[1]
        this.startTime = startTime
        this.endTime = endTime
        this.duration = duration
        const { targetArea = '未命名' } = newData[2]
        newData[0].forEach(feature => {
          let features = []
          const features1 = feature.startAreaGeoJson.features[0]
          const features2 = feature.visibleAreaGeoJson.features[0]
          const features3 = feature.endAreaGeoJson.features[0]
          features = [...features, features1, features2, features3]
          this.$refs.marker.viewImport({
            feature: features,
            name: targetArea
          })
        })
        // this.$refs.marker.viewLocalCesium(features)
        // viewImport
        this.getResult(newData[1])
      }
    }
  },
  methods: {
    // 设置晨昏
    setNight (e) {
      this.viewer.scene.globe.enableLighting = e
    },
    // 切换底图
    changMap (e) {
      if (e === 'TDL_YX') {
        this.viewer.imageryLayers._layers[0].show = true
        this.viewer.imageryLayers._layers[1].show = false
        // this.viewer.imageryLayers._layers[2].show = false
      } else if (e === 'TDT_SL') {
        this.viewer.imageryLayers._layers[0].show = false
        this.viewer.imageryLayers._layers[1].show = true
        // this.viewer.imageryLayers._layers[2].show = false
      } else {
        this.viewer.imageryLayers._layers[0].show = false
        this.viewer.imageryLayers._layers[1].show = false
        // this.viewer.imageryLayers._layers[2].show = true
      }
    },
    // 获取结果
    getResult (feature = {}) {
      const managers = this.$refs.marker.getResult()
      console.log(managers)
      const arr = []
      // const createTime = moment().format('YYYY-MM-DD HH:mm:ss')
      // for (let m of managers) {
      //   arr.push(m.toGeoJson())
      // }
      const {
        startTime,
        endTime,
        duration
      } = this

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
            startTime,
            endTime,
            duration,
            feature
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
      data.forEach(item => {
        const {
          data: feature,
          id
        } = item

        this.$refs.marker?.viewImport({
          feature,
          id
        })
      })
      // features.forEach((item, index) => {
      //   const id = data[index]?.id
      //   this.$refs.marker?.viewImport(item, id)
      // })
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
    },
    // 比例尺
    cesiumScale () {
      let geodesic = new Cesium.EllipsoidGeodesic()
      let distances = [
        1,
        2,
        3,
        5,
        10,
        20,
        30,
        50,
        100,
        200,
        300,
        500,
        1000,
        2000,
        3000,
        5000,
        10000,
        20000,
        30000,
        50000,
        100000,
        200000,
        300000,
        500000,
        1000000,
        2000000,
        3000000,
        5000000,
        10000000,
        20000000,
        30000000,
        50000000
      ]
      // Find the distance between two pixels at the bottom center of the screen.
      let scene = this.viewer.scene
      let width = scene.canvas.clientWidth
      let height = scene.canvas.clientHeight
      let left = scene.camera.getPickRay(
        new Cesium.Cartesian2((width / 2) | 0, height - 1)
      )
      let right = scene.camera.getPickRay(
        new Cesium.Cartesian2((1 + width / 2) | 0, height - 1)
      )
      let globe = scene.globe
      let leftPosition = globe.pick(left, scene)
      let rightPosition = globe.pick(right, scene)
      if (!Cesium.defined(leftPosition) || !Cesium.defined(rightPosition)) {
        this.barWidth = undefined
        this.distanceLabel = undefined
        return
      }
      let leftCartographic = globe.ellipsoid.cartesianToCartographic(
        leftPosition
      )
      let rightCartographic = globe.ellipsoid.cartesianToCartographic(
        rightPosition
      )
      geodesic.setEndPoints(leftCartographic, rightCartographic)
      let pixelDistance = geodesic.surfaceDistance
      // Find the first distance that makes the scale bar less than 100 pixels.
      let maxBarWidth = 100
      let distance
      for (
        let i = distances.length - 1;
        !Cesium.defined(distance) && i >= 0;
        --i
      ) {
        if (distances[i] / pixelDistance < maxBarWidth) {
          distance = distances[i]
        }
      }
      if (Cesium.defined(distance)) {
        let label =
          distance >= 1000
            ? (distance / 1000).toString() + ' km'
            : distance.toString() + ' m'
        this.barWidth = (distance / pixelDistance) | 0
        this.distanceLabel = label
      } else {
        this.barWidth = undefined
        this.distanceLabel = undefined
      }
    },
    setOPen () {
      this.isOpen = !this.isOpen
    },
    // 省份数据
    createProvincesBorder () {
      const that = this
      let promise = that.viewer.dataSources.add(Cesium.GeoJsonDataSource.load('/plugin/china.json'))
      promise.then(function (dataSource) {
        that.provinceData = dataSource
      }).otherwise(function (error) {
        return new Error(error)
      })
    },
    closeProvincesBorder () {
      this.viewer.dataSources.remove(this.provinceData)
    },
    setDivision (e) {
      if (e) {
        this.createProvincesBorder()
      } else {
        this.closeProvincesBorder()
      }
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
  height: calc(100% - (110px + var(--check-height)));
  position: relative;

  .map-item {
    position: absolute;
    z-index: 999;
    top: 0;
    background-color: rgba(255, 255, 255, .6);

    .map-item-box {
      transition: height .8s;
      height: auto;
    }

    .map-item-box-close {
      height: 0;
      overflow: hidden;
    }

    .div-item {
      display: flex;
      color: white;
      padding: 5px;
      border-right: 3px solid #806787;
      background: #1a1a1a;
      border-bottom: 1px solid #2c2c2c;
    }

    .item-header {
      line-height: 32px;
      font-size: 18px;
      background-color: #5b9bd5;
    }

    .div-item-content {
      padding-left: 25px;
    }

    .item-shrink {
      font-size: 12px;
      text-align: center;
      cursor: pointer;
      width: 100%;
      color: white;
      background: #1a1a1a;
      margin-top: 5px;
    }

    /deep/ .el-checkbox__input.is-checked + .el-checkbox__label, /deep/ .el-checkbox__label,
    /deep/ .el-radio__input.is-checked + .el-radio__label, /deep/ .el-radio__label {
      color: white !important;
    }
  }

  #cesiumContainer {
    width: calc(100% - 500px);
    height: 100%;
    transition: width .5s;
  }

  .btn {
    position: absolute;
    z-index: 9999;
  }

  .form-item-box-close {
    top: 200px !important;
  }

  .form-container {
    position: absolute;
    left: 10px;
    top: 50px;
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

  .map-table-view-open {
    position: absolute;
    top: 0;
    right: 180px;
    font-size: 48px;
    z-index: 9989;
  }

  .map-table-view {
    height: 100%;
    overflow: hidden;
    position: absolute;
    top: 0;
    right: 0;
    padding: 0 10px;
    z-index: 999;
    background-color: rgba(255, 255, 255, 1);
    //box-shadow: 0 0 50px 2px rgba(0, 0, 0, 0.3);
    width: 490px;
    transition: width .5s;
  }
}

/deep/ .cesium-infoBox-visible {
  display: none !important;
}

.close-table {
  .map-table-view {
    width: 0 !important;
    padding: 0 !important;
  }

  #cesiumContainer {
    width: 100% !important;
  }

  /deep/ #drawtoolPanel {
    right: 180px !important;
  }

  .scale-container {
    right: 20px !important;
  }
}

/deep/ .cesium-viewer-bottom {
  display: none !important;
}

/deep/ .cesium-viewer-toolbar {
  //flex-direction: column;
  top: 10px;
}

.scale-container {
  position: absolute;
  z-index: 99;
  right: 510px;
  bottom: 30px;
  width: 120px;
  height: 70px;
  display: flex;
  transition: .5s;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(10, 31, 59, 0.7);
}

.scale-label {
  font-size: 12px;
  color: #fff;
  text-align: center;
}

.scale-bar {
  position: relative;
  padding-top: 10px;
}

.scale-bar::after {
  content: "";
  position: absolute;
  width: 100%;
  height: 10px;
  border: 1px solid #fff;
  border-top: none;
  left: 0;
  bottom: 0;
}
</style>
