<template>
  <div class="map-box">
    <!-- 地图容器 -->
    <div id="map-container"/>

    <!-- 地点搜索框 -->
    <search-bar class="map-box__search-bar"/>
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

require('leaflet-draw')

export default {
  name: 'mapBox',
  components: {
    SearchBar
  },
  data () {
    return {
      isClose: false,
      map: null, // leaflet挂载对象
      featureGroup: null, // map上的featureGroup
      mapOpt: {
        zoom: 7,
        zoomControl: false, // + -放大缩小图标是否显示
        center: [22.67, 114.18], // 默认显示区域
        render: L.canvas(), // 渲染方式，canvas或svg
        crs: L.CRS.EPSG3857 // leaflet瓦片加载的核心算法必然依赖项 官方默认给定值
      }
    }
  },
  mounted () {
    this.registerOnEventBus()
    this.initMap()
  },
  beforeDestroy () {
    this.destroyFromEventBus()
  },
  methods: {
    /**
     * 初始化地图
     */
    initMap () {
      this.map = L.map('map-container', this.mapOpt)

      /* 设置地图区域选择的提示语 */
      this.setDrawTooltip()

      /* 加载地图 第一层为矢量图层，第二层为矢量标注图层 */
      L.tileLayer(this.$var.baseUrl.tianditu.vec).addTo(this.map)
      L.tileLayer(this.$var.baseUrl.tianditu.cva).addTo(this.map)

      /* 插件配置及挂载 */
      let featureGroup = new L.FeatureGroup() // 图上已绘制的图型\
      this.featureGroup = featureGroup
      this.map.addLayer(featureGroup)
      let drawControl = new L.Control.Draw({
        // 禁用直线 定位点 圆形 圆定位点
        draw: {
          polyline: false,
          marker: false,
          circle: false,
          circlemarker: false
        },
        edit: {
          featureGroup: featureGroup
        }
      })
      this.map.addControl(drawControl)

      /* 恢复用户缓存中历史目标点 */
      /* 存在Bug，缓存中恢复出的target无法edit或delete */
      this.recoveryCachedTarget()

      /* 设置图型绘制触发事件 */
      // 绘制图形结束触发事件
      this.map.on(L?.Draw.Event.CREATED, e => this.onDrawCreated(e, featureGroup))
      // 删除绘制图型触发事件
      this.map.on(L?.Draw.Event.DELETED, e => this.onDrawDeleted(e))
      // 图形已编辑并保存
      this.map.on(L?.Draw.Event.EDITED, e => this.onDrawEdited(e))
    },
    /**
     * 设置地图区域选择的提示语
     */
    setDrawTooltip () {
      /* 多边形绘制提示 */
      L.drawLocal.draw.handlers.polygon = {
        tooltip: {
          start: '点击地图开始绘制多边形',
          cont: '继续选择',
          end: '点击起点完成绘制'
        }
      }
      /* 矩形绘制提示 */
      L.drawLocal.draw.handlers.rectangle = {
        tooltip: {
          start: '点击地图并拖拽鼠标以绘制矩形'
        }
      }
      /* 简单图型结束绘制提示 */
      L.drawLocal.draw.handlers.simpleshape = {
        tooltip: {
          end: '再次点击鼠标结束图型绘制'
        }
      }
    },
    /**
     * 从缓存中恢复用户历史添加目标点
     */
    recoveryCachedTarget () {
      /* targetList中的数据先从LocalStorage中恢复出 */
      let targetList = cloneDeep(this.targetList)

      targetList.forEach(target => {
        let layer = null
        if (target.layerType === 'polygon') {
          /* 绘制多边形 */
          layer = L.polygon([target.latlngArr], {
            color: '#ff0000',
            weight: 1
          }).addTo(this.map)
            .bindPopup(target.name)
        } else if (target.layerType === 'rectangle') {
          /* 绘制正方形 */
          layer = L.rectangle(target.latlngArr, {
            color: '#ff0000',
            weight: 1
          }).addTo(this.map)
            .bindPopup(target.name)
        }

        /* 将恢复出的图层加到feature，这样才能编辑或删除 */
        if (layer) {
          this.featureGroup.addLayer(layer)
        }

        /* 统一target与新绘制node的_leaflet_id */
        target._leaflet_id = layer?._leaflet_id
        target.description = '缓存中用户框选区域'
      })
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
    },
    /**
     * Layer that was just created.
     * The type of layer this is. One of: `polyline`; `polygon`; `rectangle`; `circle`; `marker`
     * Triggered when a new vector or marker has been created.
     */
    onDrawCreated (e, featureGroup) {
      /* 将layer添加到featureGroup来获取_leaflet_id */
      featureGroup.addLayer(e.layer)

      const {
        layer,
        layerType,
        layer: {
          _leaflet_id: leafletId = null,
          _latlngs: latlngs
        }
      } = e
      const geoJson = layer.toGeoJSON()
      geoJson.geometry.coordinates[0].reverse()
      let newTarget = {}
      if (['rectangle', 'polygon'].includes(layerType)) {
        // 画的是 正方形 或者多边形
        const latlngArr = []
        latlngs[0].forEach(v => {
          const newArr = [v.lat, v.lng]
          latlngArr.push(newArr)
        })
        newTarget = {
          key: this.$fun.getSnowFlakeId(), // 生成一个唯一id
          _leaflet_id: leafletId,
          type: '手动框选',
          name: '临时目标' + leafletId,
          description: '用户手动框选区域',
          createTime: this.$dateUtil.getCurrentTime(),
          latlngArr: latlngArr,
          layerType,
          geoJson,
          userName: this.nickname,
          timeRange: this.taskTime,
          orbit: cloneDeep(this.orbit)
        }
      }

      /* 添加popup */
      layer.bindPopup(newTarget.name)

      /* 保存数据 */
      const items = [...this.targetList, newTarget]
      store.commit('imagingPlanning/SET_TARGET_LIST', items)
      this.map.addLayer(layer)

      /* 显示TargetBox */
      store.commit('taskManagement/TOGGLE_ANALYSIS_BOX_COLLAPSE', true)
    },
    /**
     * List of all layers just removed from the map.
     * Triggered when layers have been removed (and saved) from the FeatureGroup.
     */
    onDrawDeleted (e) {
      const _layers = e.layers._layers
      if (!Object.keys(_layers).length) {
        return
      }

      let leafletIds = Object.keys(_layers)
      let targetList = []
      cloneDeep(this.targetList).forEach(target => {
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
    onDrawEdited (e) {
      const _layers = e.layers._layers
      if (!Object.keys(_layers).length) {
        return
      }

      /* 用修改后的layer更新targetList的数据 */
      let targetList = cloneDeep(this.targetList)
      for (const layerId in _layers) {
        let layer = _layers[layerId]
        /* 获取对应target */
        let target = targetList.find(e => e._leaflet_id.toString() === layerId.toString())
        /* 获取layer的经纬度 */
        let latlngArr = layer._latlngs[0].map(e => [e.lat, e.lng])
        /* 获取layer的geoJson */
        const geoJson = layer.toGeoJSON()
        geoJson.geometry.coordinates[0].reverse()
        /* 更新数据 */
        target.latlngArr = latlngArr
        target.geoJson = geoJson
      }
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
    },
    /**
     * 跳转到指定地点
     */
    onClickLocation (tip) {
      let location = tip.location
      let maxZoom = this.map.getMaxZoom()
      let latLng = [location[1], location[0]]
      let marker = L.marker(latLng)
      marker.bindPopup(tip.name).openPopup()
      marker.addTo(this.map)
      // 跳转到指定坐标
      this.map.flyTo(latLng, maxZoom, {})
    },
    /**
     * 根据_leaflet_id移除地图上的layer
     */
    removeLayer (leafletId) {
      if (!leafletId) {
        return
      }
      let layer = this.map.attributionControl._map._layers[leafletId]
      if (!layer) {
        return
      }
      this.map.removeLayer(layer)
    },
    /**
     * 为AnalysisRoughResult页面绘制成像可见区域
     */
    paintRoughVisibleAreas (paintKeys) {
      // visibleAreaGeoJson最先绘制避免layer优先级高于后两个layer
      const geoJsonNameArr = ['visibleAreaGeoJson', 'startAreaGeoJson', 'endAreaGeoJson']
      const colorMap = {
        startAreaGeoJson: '#99E9F2',
        endAreaGeoJson: '#99E9F2',
        visibleAreaGeoJson: '#BAC8FF'
      }
      const descriptionMap = {
        startAreaGeoJson: '开始可见区域',
        endAreaGeoJson: '结束可见区域',
        visibleAreaGeoJson: '可见区域区域'
      }

      let roughList = cloneDeep(this.roughList)
      roughList.forEach(roughResult => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!paintKeys.includes(roughResult.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!roughResult.visibleDetail) {
          return
        }

        let layerLeafletIds = []
        geoJsonNameArr.forEach(geoJsonName => {
          let geoJson = roughResult.visibleDetail[geoJsonName]
          /* 绘制开始可见区域、结束可见区域、全局可见区域 */
          const layer = L.geoJSON(geoJson, {
              style: () => {
                const color = colorMap[geoJsonName]
                return { color }
              }
            }
          ).bindPopup(`${descriptionMap[geoJsonName]}：${roughResult.name}`)
            .addTo(this.map)
          const { _leaflet_id: leafletId } = layer
          layerLeafletIds.push(leafletId)
        })
        /* 存储所绘制可见区域的leafletId */
        roughResult.visibleAreaLeafletIds = layerLeafletIds
      })
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    /**
     * 为AnalysisDetailedResult页面绘制成像可见区域
     */
    paintDetailedVisibleAreas (paintKeys) {
      // visibleAreaGeoJson最先绘制避免layer优先级高于后两个layer
      const geoJsonNameArr = ['visibleAreaGeoJson', 'startAreaGeoJson', 'endAreaGeoJson']
      const colorMap = {
        startAreaGeoJson: '#99E9F2',
        endAreaGeoJson: '#99E9F2',
        visibleAreaGeoJson: '#BAC8FF'
      }
      const descriptionMap = {
        startAreaGeoJson: '开始可见区域',
        endAreaGeoJson: '结束可见区域',
        visibleAreaGeoJson: '可见区域区域'
      }

      let detailedList = cloneDeep(this.detailedList)
      detailedList.forEach(detailedResult => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!paintKeys.includes(detailedResult.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!detailedResult.visibleDetail) {
          return
        }

        let layerLeafletIds = []
        geoJsonNameArr.forEach(geoJsonName => {
          let geoJson = detailedResult.visibleDetail[geoJsonName]
          /* 绘制开始可见区域、结束可见区域、全局可见区域 */
          const layer = L.geoJSON(geoJson, {
              style: () => {
                const color = colorMap[geoJsonName]
                return { color }
              }
            }
          ).bindPopup(`${descriptionMap[geoJsonName]}：${detailedResult.name}`)
            .addTo(this.map)
          const { _leaflet_id: leafletId } = layer
          layerLeafletIds.push(leafletId)
        })
        /* 存储所绘制可见区域的leafletId */
        detailedResult.visibleAreaLeafletIds = layerLeafletIds
      })
      store.commit('imagingPlanning/SET_DETAILED_LIST', detailedList)
    },
    /**
     * 为AnalysisFinalResult页面绘制成像可见区域
     */
    paintFinalVisibleAreas (paintKeys) {
      // visibleAreaGeoJson最先绘制避免layer优先级高于后两个layer
      const geoJsonNameArr = ['visibleAreaGeoJson', 'startAreaGeoJson', 'endAreaGeoJson']
      const colorMap = {
        startAreaGeoJson: '#99E9F2',
        endAreaGeoJson: '#99E9F2',
        visibleAreaGeoJson: '#BAC8FF'
      }
      const descriptionMap = {
        startAreaGeoJson: '开始可见区域',
        endAreaGeoJson: '结束可见区域',
        visibleAreaGeoJson: '可见区域区域'
      }

      let finalList = cloneDeep(this.finalList)
      finalList.forEach(finalResult => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!paintKeys.includes(finalResult.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!finalResult.visibleDetail) {
          return
        }

        let layerLeafletIds = []
        geoJsonNameArr.forEach(geoJsonName => {
          let geoJson = finalResult.visibleDetail[geoJsonName]
          /* 绘制开始可见区域、结束可见区域、全局可见区域 */
          const layer = L.geoJSON(geoJson, {
              style: () => {
                const color = colorMap[geoJsonName]
                return { color }
              }
            }
          ).bindPopup(`${descriptionMap[geoJsonName]}：${finalResult.name}`)
            .addTo(this.map)
          const { _leaflet_id: leafletId } = layer
          layerLeafletIds.push(leafletId)
        })
        /* 存储所绘制可见区域的leafletId */
        finalResult.visibleAreaLeafletIds = layerLeafletIds
      })
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 通过EventBus对外暴露接口
     */
    registerOnEventBus () {
      this.$EventBus.$on('removeLayer', leafletId => this.removeLayer(leafletId))
      this.$EventBus.$on('paintRoughVisibleAreas', (paintKeys) => this.paintRoughVisibleAreas(paintKeys))
      this.$EventBus.$on('paintDetailedVisibleAreas', (paintKeys) => this.paintDetailedVisibleAreas(paintKeys))
      this.$EventBus.$on('paintFinalVisibleAreas', (paintKeys) => this.paintFinalVisibleAreas(paintKeys))
    },
    /**
     * 销毁EventBus中对外暴露的接口
     */
    destroyFromEventBus () {
      this.$EventBus.$off('removeLayer')
      this.$EventBus.$off('paintRoughVisibleAreas')
      this.$EventBus.$off('paintDetailedVisibleAreas')
      this.$EventBus.$off('paintFinalVisibleAreas')
    }
  },
  computed: {
    ...mapState({
      nickname: state => state.user.nickname,
      targetList: state => state.imagingPlanning.targetList,
      roughList: state => state.imagingPlanning.roughList,
      detailedList: state => state.imagingPlanning.detailedList,
      finalList: state => state.imagingPlanning.finalList,
      taskTime: state => state.missionPlanning.taskTime,
      orbit: state => state.missionPlanning.orbit
    })
  }
}
</script>

<style lang="scss">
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
  .map-box__search-bar {
    width: $searchBarWidth;
    position: absolute;
    top: 10px;
    left: 50px;
    z-index: 999;
  }

  .map-table-view {
    position: absolute;
    top: 0;
    right: 10px;
    z-index: 998;
    background-color: rgba(255, 255, 255, 0.6);
    width: 520px;
    transition: all .5s;

    .map-table-view-box {
      padding: 20px;
      overflow: hidden;
      max-height: 800px;
      transition: all .5s;
    }

    .map-close {
      padding: 0 !important;
      max-height: 0 !important;
    }

    .tab-btn {
      text-align: center;
      background-color: #ffffff;
      cursor: pointer;
    }
  }

  /* leaflet相关样式 */
  .leaflet-control-container {
    /* leaflet工具栏 */
    .leaflet-left {
      left: 0;
      top: 0;
    }

    /* 隐藏leaflet商标 */
    .leaflet-control-attribution {
      display: none;
    }
  }
}

.sr-only {
  display: none;
}
</style>
