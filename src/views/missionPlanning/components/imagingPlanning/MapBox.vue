<template>
  <div class="map-box" :style="getMapBoxHeight()">
    <!-- 地图容器 -->
    <div id="map-container" />

    <!-- 地点搜索框 -->
    <search-bar class="search-bar" />

    <!-- 需求展示 -->
    <demand-box class="demand-box" />

    <!-- 经纬度显示 -->
    <div class="latlng-display-box">
      <p>经度：{{ latlng.lng.toFixed(2) }}°</p>
      <p>纬度：{{ latlng.lat.toFixed(2) }}°</p>
    </div>

    <!-- 工具栏：区域经纬度输入—— -->
    <lat-lng-input-box class="latlng-input-box" />
  </div>
</template>

<script>
import 'leaflet/dist/leaflet.css'
import 'leaflet-draw/dist/leaflet.draw.css'
import store from 'store/store'
import L from 'leaflet' // 高德经纬度转化
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import SearchBar from './SearchBar'
import DemandBox from './DemandBox'
import LatLngInputBox from './LatLngInputBox'
import { circle, rewind } from '@turf/turf'

require('leaflet-draw')

const defaultDrawOptions = {
  stroke: true,
  color: '#3388ff',
  weight: 4,
  opacity: 0.5,
  fill: true,
  fillColor: null,
  fillOpacity: 0.2,
  clickable: true,
}

const defaultHighlightStyle = {
  stroke: true,
  color: '#ff0000',
  weight: 4,
  opacity: 0.5,
  fill: true,
  fillColor: null,
  fillOpacity: 0.2,
  clickable: true,
}

let map = null // leaflet挂载对象
let featureGroup = null // 可被编辑的layer
export default {
  name: 'mapBox',
  components: {
    SearchBar,
    DemandBox,
    LatLngInputBox,
  },
  props: ['defaultPageHeight'],
  data() {
    return {
      isClose: false,
      latlng: {
        lng: 0,
        lat: 0,
      },
      mapConfig: {
        zoom: 7,
        zoomControl: false, // + -放大缩小图标是否显示
        center: [22.67, 114.18], // 默认显示区域
        render: L.canvas(), // 渲染方式，canvas或svg
        crs: L.CRS.EPSG3857, // leaflet瓦片加载的核心算法必然依赖项 官方默认给定值
      },
    }
  },
  mounted() {
    this.registerOnEventBus()
    this.initMap()
  },
  beforeDestroy() {
    this.destroyFromEventBus()
  },
  methods: {
    /**
     * FIX leaflet's default icon path problems with webpack
     */
    fixMarkerIcon() {
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
        iconUrl: require('leaflet/dist/images/marker-icon.png'),
        shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
      })
    },
    getMapBoxHeight() {
      return `height: calc(100% - 68px - ${this.defaultPageHeight}px)`
    },
    /**
     * 初始化地图
     */
    initMap() {
      map = L.map('map-container', this.mapConfig)

      /* 修复Marker Icon渲染失败问题 */
      this.fixMarkerIcon()

      /* 设置地图区域选择的提示语 */
      this.LocalizedMapTooltip()

      /* 加载地图 第一层为矢量图层，第二层为矢量标注图层 */
      L.tileLayer(this.$var.baseUrl.tianditu.vec).addTo(map)
      L.tileLayer(this.$var.baseUrl.tianditu.cva).addTo(map)

      /* 插件配置及挂载 */
      featureGroup = new L.FeatureGroup() // 图上已绘制的图型
      map.addLayer(featureGroup)
      map.addControl(
        new L.Control.Draw({
          draw: {
            rectangle: true,
            polygon: true,
            polyline: false, // 禁用线段
            marker: true,
            circle: true,
            circlemarker: false, // 禁用圆形点
          },
          edit: {
            featureGroup: featureGroup,
          },
        })
      )

      /* 恢复用户缓存中历史目标点 */
      this.recoveryCachedTarget()

      /* 新增鼠标移动事件，并在界面上回显 */
      map.on('mousemove', (e) => {
        this.latlng = e.latlng
      })

      /* 设置图型绘制触发事件 */
      // 绘制图形结束触发事件
      map.on(L?.Draw.Event.CREATED, (e) => this.onDrawCreated(e))
      // 删除绘制图型触发事件
      map.on(L?.Draw.Event.DELETED, (e) => this.onDrawDeleted(e))
      // 图形已编辑并保存
      map.on(L?.Draw.Event.EDITED, (e) => this.onDrawEdited(e))
    },
    /**
     * 本地化地图操作提示语
     */
    LocalizedMapTooltip() {
      L.drawLocal = {
        draw: {
          toolbar: {
            actions: {
              title: '取消绘制',
              text: '取消',
            },
            finish: {
              title: '完成绘制',
              text: '完成',
            },
            undo: {
              title: '删除最后一次绘制点',
              text: '删除最后一次绘制点',
            },
            buttons: {
              polyline: '绘制折线',
              polygon: '绘制多边形',
              rectangle: '绘制矩形',
              circle: '绘制圆形',
              marker: '绘制标记',
              circlemarker: '绘制圆形标记（点目标）',
            },
          },
          handlers: {
            circle: {
              tooltip: {
                start: '点击并拖拽以绘制圆形',
              },
              radius: '半径',
            },
            circlemarker: {
              tooltip: {
                start: '点击地图放置圆形标记（点目标）。',
              },
            },
            marker: {
              tooltip: {
                start: '点击地图放置标记。',
              },
            },
            polygon: {
              tooltip: {
                start: '点击开始绘制多边形。',
                cont: '点击继续绘制多边形。',
                end: '点击起始点完成绘制多边形。',
              },
            },
            polyline: {
              error: '<strong>错误：</strong>形状边缘不能相交！',
              tooltip: {
                start: '点击开始绘制线条。',
                cont: '点击继续绘制线条。',
                end: '点击最后一个点完成绘制线条。',
              },
            },
            rectangle: {
              tooltip: {
                start: '点击并拖拽以绘制矩形。',
              },
            },
            simpleshape: {
              tooltip: {
                end: '释放鼠标以完成绘制。',
              },
            },
          },
        },
        edit: {
          toolbar: {
            actions: {
              save: {
                title: '保存更改',
                text: '保存',
              },
              cancel: {
                title: '取消编辑，放弃所有更改',
                text: '取消',
              },
              clearAll: {
                title: '清除所有图层',
                text: '全部清除',
              },
            },
            buttons: {
              edit: '编辑图层',
              editDisabled: '没有图层可以编辑',
              remove: '删除图层',
              removeDisabled: '没有图层可以删除',
            },
          },
          handlers: {
            edit: {
              tooltip: {
                text: '拖拽手柄或标记来编辑图型。',
                subtext: '点击取消以撤销更改。',
              },
            },
            remove: {
              tooltip: {
                text: '点击图型进行移除。',
              },
            },
          },
        },
      }
    },
    /**
     * 从缓存中恢复用户历史添加目标点
     */
    recoveryCachedTarget() {
      /* targetList中的数据先从LocalStorage中恢复出 */
      let targetList = cloneDeep(this.targetList)

      targetList.forEach((target) => {
        let layer = this.createGeoJsonLayer(target.geoJson, null, target.name)
        /* 将恢复出的图层加到feature，这样才能编辑或删除 */
        if (layer) {
          featureGroup.addLayer(layer)
        }
        /* 统一target与新绘制node的_leaflet_id */
        target._leaflet_id = layer?._leaflet_id
      })
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
    },
    /**
     * Layer that was just created.
     * The type of layer this is. One of: `polyline`; `polygon`; `rectangle`; `circle`; `marker`
     * Triggered when a new vector or marker has been created.
     */
    onDrawCreated(e) {
      /* 将layer添加到featureGroup来获取_leaflet_id */
      featureGroup.addLayer(e.layer)

      const {
        layer,
        layerType,
        layer: { _leaflet_id: leafletId = null },
      } = e
      let geoJson
      if (['circle'].includes(layerType)) {
        // 对于圆形图层，使用@turf/circle来创建GeoJSON，Turf的circle函数默认半径单位是千米，所以这里需要转换
        geoJson = circle(
          [layer.getLatLng().lng, layer.getLatLng().lat],
          layer.getRadius() / 1000,
          {
            steps: 64,
            units: 'kilometers',
          }
        )
      } else {
        // 对于其他类型的图层，直接使用.toGeoJSON()，返回Feature对象
        geoJson = rewind(layer.toGeoJSON())
      }

      let newTarget = {
        key: this.$fun.getSnowFlakeId(), // 生成一个唯一id
        _leaflet_id: leafletId,
        type: '手动框选',
        name: '临时目标' + leafletId,
        description: '用户手动框选区域',
        geoJson,
        userName: this.nickname,
      }

      /* 设置popup并将layer添加到map */
      layer.bindPopup(newTarget.name)
      map.addLayer(layer)

      /* 保存数据 */
      store.commit('imagingPlanning/SET_TARGET_LIST', [...this.targetList, newTarget])

      /* 显示TargetBox */
      store.commit('taskManagement/TOGGLE_ANALYSIS_BOX_COLLAPSE', true)
    },
    /**
     * List of all layers just removed from the map.
     * Triggered when layers have been removed (and saved) from the FeatureGroup.
     */
    onDrawDeleted(e) {
      const _layers = e.layers._layers
      if (!Object.keys(_layers).length) {
        return
      }

      let leafletIds = Object.keys(_layers)
      let targetList = []
      cloneDeep(this.targetList).forEach((target) => {
        if (!leafletIds.includes(target._leaflet_id.toString())) {
          targetList.push(target)
        }
      })
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
    },
    /**
     * 图形移动或者形状改变时对targetList中的数据进行更新
     * List of all layers just edited on the map.
     * Triggered when layers in the FeatureGroup; initialised with the plugin; have been edited and saved.
     */
    onDrawEdited(e) {
      const _layers = e.layers._layers
      if (!Object.keys(_layers).length) {
        return
      }

      /* 用修改后的layer更新targetList的数据 */
      let targetList = cloneDeep(this.targetList)
      for (const layerId in _layers) {
        let layer = _layers[layerId]
        /* 获取对应target */
        let target = targetList.find(
          (e) => e._leaflet_id.toString() === layerId.toString()
        )
        /* 获取layer的geoJson */
        // TODO：功能待修复
        target.geoJson = rewind(layer.toGeoJSON())
      }
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
    },
    /**
     * 跳转到指定地点
     */
    flyToLocation(longitude, latitude) {
      map.flyTo([latitude, longitude], map.getMaxZoom(), {})
    },
    /**
     * 根据leafletId找到layer
     */
    getLayer(leafletId) {
      if (!leafletId) {
        return null
      }
      return map.attributionControl._map._layers[leafletId]
    },
    /**
     * 根据_leaflet_id移除地图上的layer
     */
    removeLayer(leafletId) {
      let layer = this.getLayer(leafletId)
      if (!layer) {
        return
      }
      map.removeLayer(layer)
    },
    /**
     * 改变某layer的popup内容
     * @param leafletId layer的leafletId
     * @param newPopup 新popup内容
     */
    changePopup(leafletId, newPopup) {
      let layer = this.getLayer(leafletId)
      if (!layer) {
        return
      }
      layer.setPopupContent(newPopup)
    },
    /**
     * 高亮某layer
     * @param leafletId leafletId
     * @param isHighLight 是否高亮展示
     * @param highlightStyle  高亮样式
     * @param defaultStyle  取消高亮样式
     */
    highlightLayer(
      leafletId,
      isHighLight = true,
      highlightStyle = null,
      defaultStyle = null
    ) {
      let style
      if (isHighLight) {
        style = highlightStyle || defaultHighlightStyle
      } else {
        style = defaultStyle || defaultDrawOptions
      }
      try {
        // 兼容各类型Layer
        this.getLayer(leafletId).setStyle(style)
      } catch (e) {}
    },
    /**
     * 将GeoJson转为LeafletMap上的Layer
     */
    createGeoJsonLayer(geoJson, style, popup) {
      if (!geoJson) {
      }
      if (!style) {
        style = {
          style: () => {
            return {
              ...defaultDrawOptions,
              fillColor: defaultDrawOptions.fillColor || defaultDrawOptions.color, // 如果fillColor为null，则使用color作为填充色
            }
          },
        }
      }
      let geoJsonObj = typeof geoJson === 'string' ? JSON.parse(geoJson) : geoJson
      let layerGroup = L.geoJSON(geoJsonObj, style).bindPopup(popup).addTo(map)
      return layerGroup.getLayers()[0]
    },
    /**
     * 为AnalysisRoughResult页面绘制成像可见区域
     */
    paintRoughVisibleAreas(paintKeys) {
      // visibleAreaGeoJson最先绘制避免layer优先级高于后两个layer
      const geoJsonNameArr = ['visibleAreaGeoJson', 'startAreaGeoJson', 'endAreaGeoJson']

      const style = {
        stroke: true,
        color: '#FF8F00',
        opacity: 0.5,
      }

      const descriptionMap = {
        startAreaGeoJson: '开始可见区域',
        endAreaGeoJson: '结束可见区域',
        visibleAreaGeoJson: '可见区域区域',
      }

      let roughList = cloneDeep(this.roughList)
      roughList.forEach((roughResult) => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!paintKeys.includes(roughResult.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!roughResult.visibleDetail) {
          return
        }

        let layerLeafletIds = []
        geoJsonNameArr.forEach((geoJsonName) => {
          let geoJson = roughResult.visibleDetail[geoJsonName]
          /* 绘制开始可见区域、结束可见区域、全局可见区域 */
          const layer = this.createGeoJsonLayer(
            geoJson,
            style,
            `${descriptionMap[geoJsonName]}：${roughResult.name}`
          )
          layerLeafletIds.push(layer._leaflet_id)
        })
        /* 存储所绘制可见区域的leafletId */
        roughResult.visibleAreaLeafletIds = layerLeafletIds
      })
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    /**
     * 为AnalysisDetailedResult页面绘制成像可见区域
     */
    paintDetailedVisibleAreas(paintKeys) {
      // visibleAreaGeoJson最先绘制避免layer优先级高于后两个layer
      const geoJsonNameArr = ['visibleAreaGeoJson', 'startAreaGeoJson', 'endAreaGeoJson']

      const style = {
        stroke: true,
        color: '#FF8F00',
        opacity: 0.5,
      }

      const descriptionMap = {
        startAreaGeoJson: '开始可见区域',
        endAreaGeoJson: '结束可见区域',
        visibleAreaGeoJson: '可见区域区域',
      }

      let detailedList = cloneDeep(this.detailedList)
      detailedList.forEach((detailedResult) => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!paintKeys.includes(detailedResult.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!detailedResult.visibleDetail) {
          return
        }

        let layerLeafletIds = []
        geoJsonNameArr.forEach((geoJsonName) => {
          let geoJson = detailedResult.visibleDetail[geoJsonName]
          /* 绘制开始可见区域、结束可见区域、全局可见区域 */
          const layer = this.createGeoJsonLayer(
            geoJson,
            style,
            `${descriptionMap[geoJsonName]}：${detailedResult.name}`
          )
          layerLeafletIds.push(layer._leaflet_id)
        })
        /* 存储所绘制可见区域的leafletId */
        detailedResult.visibleAreaLeafletIds = layerLeafletIds
      })
      store.commit('imagingPlanning/SET_DETAILED_LIST', detailedList)
    },
    /**
     * 为AnalysisFinalResult页面绘制成像可见区域
     */
    paintFinalVisibleAreas(paintKeys) {
      // visibleAreaGeoJson最先绘制避免layer优先级高于后两个layer
      const geoJsonNameArr = ['visibleAreaGeoJson', 'startAreaGeoJson', 'endAreaGeoJson']

      const style = {
        stroke: true,
        color: '#FF8F00',
        opacity: 0.5,
      }

      const descriptionMap = {
        startAreaGeoJson: '开始可见区域',
        endAreaGeoJson: '结束可见区域',
        visibleAreaGeoJson: '可见区域区域',
      }

      let finalList = cloneDeep(this.finalList)
      finalList.forEach((finalResult) => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!paintKeys.includes(finalResult.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!finalResult.visibleDetail) {
          return
        }

        let layerLeafletIds = []
        geoJsonNameArr.forEach((geoJsonName) => {
          let geoJson = finalResult.visibleDetail[geoJsonName]
          /* 绘制开始可见区域、结束可见区域、全局可见区域 */
          const layer = this.createGeoJsonLayer(
            geoJson,
            style,
            `${descriptionMap[geoJsonName]}：${finalResult.name}`
          )
          layerLeafletIds.push(layer._leaflet_id)
        })
        /* 存储所绘制可见区域的leafletId */
        finalResult.visibleAreaLeafletIds = layerLeafletIds
      })
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 添加需求目标到targetList
     */
    addDemandTarget(demand, replaceIndex = null) {
      // TODO：功能待修复
      /* 绘制需求框选区域 */
      const geoJson = JSON.parse(demand.geom)
      let demandName = demand.name
      let layer = this.createGeoJsonLayer(
        geoJson,
        defaultDrawOptions,
        `需求目标：${demandName}`
      )

      /* 组装target */
      layer = layer._layers[Object.keys(layer._layers)[0]]
      let { _leaflet_id: leafletId } = layer
      // 获取layer的GeoJson
      const layerGeoJson = rewind(layer.toGeoJSON())

      let newTarget = {
        key: this.$fun.getSnowFlakeId(), // 生成一个唯一id
        _leaflet_id: leafletId,
        type: '需求目标',
        name: demandName,
        description: demand.demandDesc,
        geoJson: layerGeoJson,
        userName: this.nickname,
        priority: demand.priority,
        frequency: demand.frequency,
        cloudPercent: demand.cloudPercent,
        lateralSwingAngle: demand.lateralSwingAngle,
        demandDetail: demand,
      }

      /* 保存数据 */
      let targetList = cloneDeep(this.targetList)
      if (replaceIndex !== null) {
        /* 替换原有元素 */
        this.removeLayer(targetList[replaceIndex]._leaflet_id)
        targetList.splice(replaceIndex, 1, newTarget)
        store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
      } else {
        targetList.push(newTarget)
        store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
      }
      featureGroup.addLayer(layer)

      /* 显示TargetBox */
      store.commit('taskManagement/TOGGLE_ANALYSIS_BOX_COLLAPSE', true)
    },
    /**
     * 添加自定义目标到targetList
     * @param type 目标类型，Point-点目标，Polygon-区域目标
     * @param lngLatArr 经度在前，纬度在后的经纬度的double[][]数组
     */
    addCustomTarget(type, lngLatArr) {
      // 多边形区域直接使用GeoJson添加到map
      let geoJson
      if (type === 'Polygon') {
        geoJson = rewind({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [lngLatArr],
          },
        })
      } else if (type === 'Point') {
        geoJson = {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Point',
            coordinates: [lngLatArr[0][0], lngLatArr[0][1]],
          },
        }
      }

      let targetName = type === 'Point' ? '自定义点目标' : '自定义区域目标'
      let layer = this.createGeoJsonLayer(geoJson, defaultDrawOptions, targetName)
      // layer = layer._layers[Object.keys(layer._layers)[0]]
      featureGroup.addLayer(layer)

      /* 组装target */
      let { _leaflet_id: leafletId } = layer

      let newTarget = {
        key: this.$fun.getSnowFlakeId(), // 生成一个唯一id
        _leaflet_id: leafletId,
        type: '用户输入',
        name: targetName,
        description: '用户自定义输入目标',
        geoJson: rewind(layer.toGeoJSON()),
        userName: this.nickname,
      }

      /* 保存数据 */
      const items = [...this.targetList, newTarget]
      store.commit('imagingPlanning/SET_TARGET_LIST', items)

      /* 显示TargetBox */
      store.commit('taskManagement/TOGGLE_ANALYSIS_BOX_COLLAPSE', true)
    },
    /**
     * 通过EventBus对外暴露接口
     */
    registerOnEventBus() {
      this.$EventBus.$on('removeLayer', (leafletId) => this.removeLayer(leafletId))
      this.$EventBus.$on('paintRoughVisibleAreas', (paintKeys) =>
        this.paintRoughVisibleAreas(paintKeys)
      )
      this.$EventBus.$on('paintDetailedVisibleAreas', (paintKeys) =>
        this.paintDetailedVisibleAreas(paintKeys)
      )
      this.$EventBus.$on('paintFinalVisibleAreas', (paintKeys) =>
        this.paintFinalVisibleAreas(paintKeys)
      )
      this.$EventBus.$on('addDemandTarget', (demand, index) =>
        this.addDemandTarget(demand, index)
      )
      this.$EventBus.$on('addCustomTarget', (type, lngLatArr) =>
        this.addCustomTarget(type, lngLatArr)
      )
      this.$EventBus.$on('changePopup', (leafletId, newPopup) =>
        this.changePopup(leafletId, newPopup)
      )
      this.$EventBus.$on('highlightLayer', (leafletId, isHighLight, defaultStyle) =>
        this.highlightLayer(leafletId, isHighLight, null, defaultStyle)
      )
    },
    /**
     * 销毁EventBus中对外暴露的接口
     */
    destroyFromEventBus() {
      this.$EventBus.$off('removeLayer')
      this.$EventBus.$off('paintRoughVisibleAreas')
      this.$EventBus.$off('paintDetailedVisibleAreas')
      this.$EventBus.$off('paintFinalVisibleAreas')
      this.$EventBus.$off('addDemandTarget')
      this.$EventBus.$off('addCustomTarget')
      this.$EventBus.$off('changePopup')
      this.$EventBus.$off('highlightLayer')
    },
  },
  computed: {
    ...mapState({
      nickname: (state) => state.user.nickname,
      targetList: (state) => state.imagingPlanning.targetList,
      roughList: (state) => state.imagingPlanning.roughList,
      detailedList: (state) => state.imagingPlanning.detailedList,
      finalList: (state) => state.imagingPlanning.finalList,
      taskTime: (state) => state.missionPlanning.taskTime,
    }),
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
$searchBarWidth: 400px;

.map-box {
  width: 100%;
  height: calc(100% - 68px);
  position: relative;

  /* 地图容器 */
  #map-container {
    width: 100%;
    height: 100%;
  }

  /* 地点搜索框 */
  .search-bar {
    width: $searchBarWidth;
    position: absolute;
    top: 10px;
    left: 50px;
    z-index: 999;
  }

  /* 需求展示 */
  .demand-box {
    width: $searchBarWidth;
    height: 0;
    position: absolute;
    top: 54px;
    left: 50px;
    z-index: 998;
  }

  /* leaflet相关样式 */
  ::v-deep .leaflet-control-container {
    /* leaflet工具栏 */
    .leaflet-left {
      left: 0;
      top: 30px;
    }

    /* 隐藏leaflet商标 */
    .leaflet-control-attribution {
      display: none;
    }

    /* leaflet工具栏 */
    .leaflet-draw-toolbar {
      border: 1px solid rgba(0, 0, 0, 0.2);
    }
  }
}

.latlng-display-box {
  position: absolute;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: center;
  right: 8px;
  bottom: 5px;
  font-size: 13px;
  background-color: #ffffffb5;
  padding: 2px 8px;
  border-radius: 3px;
}

.latlng-input-box {
  position: absolute;
  z-index: 1000;
  left: 10px;
  top: 10px;
}

.sr-only {
  display: none;
}
</style>
