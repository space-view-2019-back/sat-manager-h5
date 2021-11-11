<template>
  <div :class="isOpen ? 'close-table' : 'open-table'" :style="checkStyle" class="map-cesium">
    <!--    <cesiumDrawViewer ref='marker' :is-open="isOpen" @setOPen="setOPen"></cesiumDrawViewer>-->
    <div id="cesiumContainer" :key="componentsKey" class="fullSize">
      <div class="custom-toolbar">
        <ul>
          <li>
            <el-tooltip :content="isOpen ? '展开table' : '关闭table'" effect="dark" placement="top-end">
              <el-button
                :icon="isOpen ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'"
                class="change-width"
                type="text"
                @click="setOPen"
              />
            </el-tooltip>
          </li>
          <li>
            <i
              class="iconfont iconpolygon icon-class"
              title="添加多边形(双击完成绘制，右键结束)"
              @click="startEdit"
            ></i>
          </li>
        </ul>
      </div>
    </div>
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
          <div class="div-item-title">距离测量</div>
          <div class="div-item-content">
            <el-button size="mini" @click="measurement">距离</el-button>
            <el-button size="mini" @click="removeMeasurement">清空</el-button>
          </div>
        </div>
<!--        <div class="div-item">-->
<!--          <div class="div-item-title">中国行政区域</div>-->
<!--          <div class="div-item-content">-->
<!--            <el-checkbox v-model="division" @change="setDivision">行政区域</el-checkbox>-->
<!--          </div>-->
<!--        </div>-->
        <div v-if="show">
          <div class="div-item">
            <div class="div-item-title">夹角1</div>
            <div class="div-item-content">
              <el-slider
                v-model="form.angle1"
                :max="90"
                :min="0"
                :show-tooltip="true"
                @input="(val) => setData(val, 'angle1')"
                :show-input = "true"
                :show-input-controls="false"
                input-size="mini"
              ></el-slider>
            </div>
          </div>
          <div class="div-item">
            <div class="div-item-title">夹角2</div>
            <div class="div-item-content">
              <el-slider
                v-model="form.angle2"
                :max="90"
                :min="0"
                :show-tooltip="true"
                @input="(val) => setData(val, 'angle2')"
                :show-input = "true"
                :show-input-controls="false"
              ></el-slider>
            </div>
          </div>
          <div class="div-item">
            <div class="div-item-title">Heading</div>
            <div class="div-item-content">
              <el-slider
                v-model="form.heading"
                :max="360"
                :min="0"
                :show-tooltip="true"
                @input="(val) => setData1(val, 'heading')"
                :show-input = "true"
                :show-input-controls="false"
              ></el-slider>
            </div>
          </div>
          <div class="div-item">
            <div class="div-item-title">roll</div>
            <div class="div-item-content">
              <el-slider
                v-model="form.roll"
                :max="360"
                :min="0"
                :show-tooltip="true"
                @input="(val) => setData1(val, 'roll')"
                :show-input = "true"
                :show-input-controls="false"
              ></el-slider>
            </div>
          </div>
          <div class="div-item">
            <div class="div-item-title">pitch</div>
            <div class="div-item-content">
              <el-slider
                v-model="form.pitch"
                :max="360"
                :min="0"
                :show-tooltip="true"
                @input="(val) => setData1(val, 'pitch')"
                :show-input = "true"
                :show-input-controls="false"
              ></el-slider>
            </div>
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
      <div class="scale-lon">
        经度： {{lon}} 维度：{{lat}}
      </div>
      <div class="scale-box">
        <div v-if="distanceLabel" class="scale-label">{{ distanceLabel || 0 }}</div>
        <div
          v-if="barWidth"
          :style="{ width: barWidth + 'px' }"
          class="scale-bar"
        ></div>
      </div>
    </div>
  </div>
</template>

<script>
import * as Cesium from 'cesium'
import SatelliteTransit from './plugin/satelliteTransit'
import Tags from './Tags'
import { mapGetters } from 'vuex'
import store from 'store/store'
import { cloneDeep } from 'lodash'
import DrawPolygon from './plugin/DrawPolygon'
import bus from 'utils/bus'
// import { DatGui, DatString } from 'dat-gui-vue'
let draw
// let Cesium = null
export default {
  name: 'mapCesium',
  props: ['defaultPageHeight'],
  mounted () {
    const that = this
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
    const viewer = new Cesium.Viewer('cesiumContainer', {
      shouldAnimate: true,
      geocoder: false,
      navigationHelpButton: false,
      baseLayerPicker: false,
      // 设置地图
      imageryProvider: this.TDL_YX
    })
    // 鼠标移动获取经纬度
    const handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas)
    handler.setInputAction(function (event) {
      let pRadians = viewer.scene.pickPosition(event.endPosition)
      if (!pRadians) return
      let cartographic = Cesium.Cartographic.fromCartesian(pRadians)
      let longitude = Cesium.Math.toDegrees(cartographic.longitude)
      let latitude = Cesium.Math.toDegrees(cartographic.latitude)
      // 转化笛卡尔坐标 为经纬度
      if (longitude) {
        that.lon = (longitude + '').substr(0, 6)
        that.lat = (latitude + '').substr(0, 6)
      }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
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
    // 几何图形要依附于模型必须开启depthTestAgainstTerrain
    viewer.scene.globe.depthTestAgainstTerrain = true
    const sat = new SatelliteTransit(viewer)
    that.sat = sat
    sat.initST()
    draw = new DrawPolygon(viewer)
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
    viewer.scene.globe.enableLighting = true
    window.viewer = this.viewer = viewer
    // 场景变化监听事件
    viewer.scene.postRender.addEventListener(function () {
      that.cesiumScale()
    })
    window.viewer.camera.flyHome(0)
    bus.$on('finishDraw', ({
      type,
      feats
    }) => {
      if (type === 'echo') {
        store.dispatch('imagingPlanning/setResultList', feats)
      } else {
        // 得到绘制完成后的数据
        const managers = draw._drawMap.values()
        const arr = []
        for (let m of managers) {
          if (!m.targetArea) m.targetArea = '未命名'
          m.type = '多边形'
          arr.push(m)
        }
        store.dispatch('imagingPlanning/setTarget', arr)
      }
    })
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
      isShrink: false,
      isEdit: false,
      lat: 0,
      lon: 0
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
        this.resultGeo(newData)
        // this.$refs.marker.viewLocalCesium(features)
        // viewImport
        this.getResult(newData[1], targetArea)
      }
    }
  },
  methods: {
    // 显示分析结果
    resultGeo (newData = []) {
      newData[0].forEach(feature => {
        let features = []
        const features1 = feature.startAreaGeoJson.features[0]
        const features2 = feature.visibleAreaGeoJson.features[0]
        const features3 = feature.endAreaGeoJson.features[0]
        features = [{ data: features1 }, { data: features2 }, { data: features3 }]
        draw.loadGeoJson(features, 'echo')
      })
    },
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
    getResult (feature = {}, name) {
      const managers = draw._echoMap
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
      let num = 0
      managers.forEach((value, key) => {
        const targetArea = name + '结果' + num
        const data = []
        const ids = []
        value.forEach(v => {
          data.push(v?.data)
          ids.push(v?.id)
        })
        const obj = {
          id: key,
          data,
          startTime,
          endTime,
          duration,
          feature,
          targetArea,
          ids
        }
        arr.push(obj)
        num += 1
      })
      let newDarr = [...this.resultList, ...arr]
      newDarr.filter(v => v.id)
      store.dispatch('imagingPlanning/setResultList', newDarr)
    },
    // 删除结果
    deleteResult (ids = []) {
      const resultIds = []
      const featIds = []
      ids.forEach(v => {
        resultIds.push(v.id)
        v.ids.forEach(id => featIds.push(id))
      })
      resultIds.forEach(id => {
        const index = this.resultList.map(v => v.id).indexOf(id)
        if (index > -1) {
          this.resultList.splice(index, 1)
          draw.removeEcho(id)
          featIds.forEach(v => draw.removeResultOne(v))
        }
      })
      // this.$refs.marker.deleteResult(ids)
      store.dispatch('imagingPlanning/setResultList', this.resultList)
    },
    // 回显分析结果
    viewLocalResult () {
      const data = cloneDeep(this.resultList)
      draw.loadJsons(data, 'echo')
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
          data = [],
          targetArea = '未命名' + index
        } = v
        const obj = {
          id,
          createTime,
          data,
          targetArea
        }
        features.push(obj)
      })
      draw.loadGeoJson(features, 'draw')

      // this.$refs.marker?.viewLocalCesium(features)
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
      draw.removeAll()
      // this.$refs.marker.removeAll()
    },
    removeOne (data) {
      const { id } = data
      draw.removeOne(id)
      // this.$refs.marker.removeOne(data)
    },
    edit () {
      this.sat.noEdit = false
      // graphicManager.heightReference = this.graphicHeight
      // const option = CesiumPolygon.defaultStyle
      // option.outline = true
      // option.outlineColor = Cesium.Color.fromCssColorString(
      //   'rgba(247,224,32,1)'
      // )
      // option.outlineWidth = parseInt(this.outlineWidth)
      // option.color = Cesium.Color.fromCssColorString(this.polygonColor);
      // graphicManager.material = Cesium.Color.fromCssColorString(
      //   'rgba(247,224,32,0.5)'
      // )
      // graphicManager.style = option
      // graphicManager.createPolygon()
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
    },
    startEdit () {
      this.isEdit = !this.isEdit
      // 判断是否处于绘制状态
      draw.disrotyDraw()
      if (this.isEdit) {
        console.log('当前可以绘制')
        draw.startDraw()
        this.isEdit = false
      }
    },
    viewImplicit (ids, type) {
      draw.viewImplicit(ids, type)
    },
    // 距离测量
    measurement () {
      console.log('距离测量')
      draw.drawLine()
    },
    removeMeasurement () {
      draw.removeMeasurement()
    }
  },
  beforeDestroy () {
    // 销毁单例模式
    bus.$off('finishDraw')
  }
}
</script>

<style lang="scss" scoped>
.map-cesium {
  width: 100%;
  height: calc(100% - (110px + var(--check-height)));
  position: relative;

  .custom-toolbar {
    position: absolute;
    right: 82px;
    top: 12px;
    z-index: 99999;

    ul {
      display: flex;

      li {
        width: 30px;
        height: 30px;
        background-color: #2c2f32;
        margin-right: 3px;
        text-align: center;
        cursor: pointer;
        border-radius: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }

    .el-button {
      padding: 0;
    }

    .icon-class, .change-width {
      color: #FFFFFF;
      font-size: 22px;
    }
  }

  .map-item {
    position: absolute;
    z-index: 999;
    top: 0;
    background-color: rgba(255, 255, 255, .6);
    margin: 5px 0 0 5px;
    /deep/.el-input-number.is-without-controls .el-input__inner, /deep/.el-slider__input {
      padding: 0!important;
      width: 50px;
    }
    /deep/ .el-slider__runway.show-input {
      width: calc(100% - 65px);
    }
    .div-item-title {
      display: flex;
      width: 50px;
      align-items: center;
    }
    /deep/ .el-radio {
      margin-right: 10px;
    }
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
      width: calc(100% - 55px);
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
    position: relative;
  }

  .btn {
    position: absolute;
    z-index: 9999;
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
  bottom: 2.5em;
  width: 280px;
  display: flex;
  transition: .5s;
  font-weight: bold;
  //flex-direction: column;
  justify-content: space-between;
  align-items: center;
  height: 36px;
  padding: 0 10px;
  //background: rgba(10, 31, 59, 0.7);
}
.scale-lon {
  color: #FFFFFF;
  font-size: 12px;
}
.scale-box {
  display: flex;
  flex-direction: column;
  align-items: center;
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
