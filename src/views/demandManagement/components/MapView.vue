<template>
  <div id="map-view">
    <div id="demand-map">
    </div>
    <FunctionMenuCard :geoJSONObj="geoJSONObj" @point="drawPoint" @rectangle="drawRectangle" @polygon="drawPolygon"
                      @end="drawOff"></FunctionMenuCard>
  </div>
</template>

<script>
import leaflet from 'leaflet'
import Map from '@/utils/map'
import FunctionMenuCard from 'views/demandManagement/components/FunctionMenuCard'

export default {
  name: 'MapView.vue',
  components: {
    FunctionMenuCard
  },
  data () {
    return {
      mapOptions: {
        zoom: 7,
        zoomControl: false,
        center: [22.67, 114.18],
        render: leaflet.canvas()
      },
      tempGp: {
        lineNode: [],
        lineNodeLen: 0,
        tempLine: null,
        polygonNode: [],
        polygonNodeLen: 0,
        tempNode: [],
        tempPolygon: null,
        rectangleNode: [],
        rectangleNodeLen: 0,
        tempRectangle: null
      },
      shapeLayer: null, // 用于统一管理绘制的各类图形
      geoJSONObj: null, // 用于存储绘制后转成的geoJSON对象，传递给FunctionMenu发给后端
      map: null // leaflet map 对象
    }
  },
  mounted () {
    // 创建地图并加载相应图层
    this.map = Map.createMap('demand-map', this.mapOptions)
    this.baseLayer = Map.createTileLayer(this.map, 'https://t4.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c', {})
    this.nameMarkerLayer = Map.createTileLayer(this.map, 'https://t4.tianditu.gov.cn/DataServer?T=cva_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c', {})
    this.$store.commit('leafletMap/SET_LEAFLET_MAP', this.map)
  },
  methods: {
    drawOn () {
      Map.addCursorStyle(this.map, 'cross-hair-cursor')
      if (this.map.hasLayer(this.shapeLayer)) {
        this.map.removeLayer(this.shapeLayer)
      }
      this.clearTemps()
      // 移除监听地图事件
      this.map.off('click')
      this.map.off('mousemove')
      this.map.off('dblclick')
      this.map.doubleClickZoom.disable()
    },
    drawOff () {
      // 移除监听地图点击事件
      this.map.off('click')
      this.map.off('mousemove')
      this.map.off('dblclick')
      this.map.doubleClickZoom.enable()
      // 复原鼠标平移样式
      Map.removeCursorStyle(this.map)
      // 将所绘制的几何形状转为geoJSON
      this.geoJSONObj = this.shapeLayer.toGeoJSON()
    },
    clearTemps () {
      // 清空面中间数据
      this.tempGp.polygonNode = []
      this.tempGp.polygonNodeLen = 0
      if (this.tempGp.tempPolygon) this.tempGp.tempPolygon.remove()
      this.tempGp.tempNode.map(el => el.remove())
      // 清空线中间数据
      this.tempGp.lineNode = []
      this.tempGp.lineNodeLen = 0
      if (this.tempGp.tempLine) this.tempGp.tempLine.remove()
      this.tempGp.tempNode.map(el => el.remove())
    },
    addNode (latLng, map) {
      let node = Map.createIcon({
        iconUrl: require('@/assets/images/leaflet/node2.png'),
        iconSize: [16, 16]
      })
      node = Map.createMakerByLatLng(latLng, {
        icon: node
      })
      node.addTo(map)
      return node
    },
    drawPoint () {
      this.drawOn()
      this.map.on('click', evt => {
        this.shapeLayer = Map.createMakerByLatLng(evt.latlng).addTo(this.map)
        this.drawOff()
      })
    },
    drawPolyline () {
      this.drawOn()
      let tempPolygonOpts = {
        color: 'rgba(255, 0, 0, 0.85)',
        weight: 3,
        opacity: 0.85
      }
      let finalPolygonOpts = {
        color: 'rgba(0, 255, 0, 0.85)',
        weight: 3,
        opacity: 0.85
      }
      this.map.on('click', evt => {
        this.tempGp.lineNode.push([evt.latlng.lat, evt.latlng.lng])
        this.tempGp.tempNode.push(this.addNode(evt.latlng, this.map))
        this.tempGp.lineNodeLen = this.tempGp.lineNode.length
      })
      this.map.on('mousemove', evt => {
        if (this.tempGp.lineNodeLen >= 1) {
          if (this.tempGp.tempLine) {
            this.tempGp.tempLine.remove()
          }
          this.tempGp.lineNode[this.tempGp.lineNodeLen] = [
            evt.latlng.lat,
            evt.latlng.lng
          ]
          this.tempGp.tempLine = Map.createPolyline(
            this.map,
            this.tempGp.lineNode,
            tempPolygonOpts
          )
        }
      })
      this.map.on('dblclick', () => {
        this.shapeLayer =
          Map.createPolyline(
            this.map,
            this.tempGp.lineNode,
            finalPolygonOpts
          )
        this.drawOff()
        this.tempGp.lineNode = []
        this.tempGp.lineNodeLen = 0
        this.tempGp.tempLine.remove()
        this.tempGp.tempNode.map(el => el.remove())
      })
    },
    drawRectangle () {
      this.drawOn()
      let tempRectOpts = {
        color: 'rgba(255, 0, 0, 0.85)',
        weight: 3,
        opacity: 0.85
      }
      let finalRectOpts = {
        color: 'rgba(0, 255, 0, 0.85)',
        weight: 3,
        opacity: 0.85
      }
      this.map.on('click', evt => {
        this.tempGp.rectangleNode.push([evt.latlng.lat, evt.latlng.lng])
        this.tempGp.rectangleNodeLen = this.tempGp.rectangleNode.length
        this.tempGp.tempNode.push(this.addNode(evt.latlng, this.map))
        if (this.tempGp.rectangleNodeLen > 1) {
          this.shapeLayer = Map.createRectangle(
            this.map,
            this.tempGp.rectangleNode,
            finalRectOpts
          )
          this.drawOff()
          this.tempGp.rectangleNode = []
          this.tempGp.rectangleNodeLen = 0
          this.tempGp.tempRectangle.remove()
          this.tempGp.tempNode.map(el => el.remove())
        }
      })
      this.map.on('mousemove', evt => {
        if (this.map.hasLayer(this.tempGp.tempRectangle)) {
          this.map.removeLayer(this.tempGp.tempRectangle)
        }
        if (this.tempGp.rectangleNodeLen === 1) {
          this.tempGp.rectangleNode[this.tempGp.rectangleNodeLen] = [
            evt.latlng.lat,
            evt.latlng.lng
          ]
          this.tempGp.tempRectangle = Map.createRectangle(
            this.map,
            this.tempGp.rectangleNode,
            tempRectOpts
          )
        }
      })
    },
    drawPolygon () {
      this.drawOn()
      let tempPolygonOpts = {
        color: 'rgba(255, 0, 0, 0.85)',
        weight: 3,
        opacity: 0.85
      }
      let finalPolygonOpts = {
        color: 'rgba(0, 255, 0, 0.85)',
        weight: 3,
        opacity: 0.85
      }
      this.map.on('click', evt => {
        this.tempGp.polygonNode.push([evt.latlng.lat, evt.latlng.lng])
        this.tempGp.polygonNodeLen = this.tempGp.polygonNode.length
        this.tempGp.tempNode.push(this.addNode(evt.latlng, this.map))
      })
      this.map.on('mousemove', evt => {
        if (this.tempGp.tempPolygon) this.tempGp.tempPolygon.remove()
        if (this.tempGp.polygonNodeLen === 1) {
          this.tempGp.polygonNode[this.tempGp.polygonNodeLen] = [
            evt.latlng.lat,
            evt.latlng.lng
          ]
          this.tempGp.tempPolygon = Map.createPolyline(
            this.map,
            this.tempGp.polygonNode,
            tempPolygonOpts
          )
        } else if (this.tempGp.polygonNodeLen >= 2) {
          this.tempGp.polygonNode[this.tempGp.polygonNodeLen] = [
            evt.latlng.lat,
            evt.latlng.lng
          ]
          this.tempGp.tempPolygon = Map.createPolygon(
            this.map,
            this.tempGp.polygonNode,
            tempPolygonOpts
          )
        }
      })
      this.map.on('dblclick', () => {
        this.shapeLayer = Map.createPolygon(
          this.map,
          this.tempGp.polygonNode,
          finalPolygonOpts
        )
        this.drawOff()
        this.tempGp.polygonNode = []
        this.tempGp.polygonNodeLen = 0
        this.tempGp.tempPolygon.remove()
        this.tempGp.tempNode.map(el => el.remove())
      })
    }
  }
}
</script>

<style scoped>
#map-view {
  height: 100%;
  width: 100%;
}

#demand-map {
  height: 100%;
  width: 100%;
}

.leaflet-container.cross-hair-cursor {
  cursor: crosshair;
}
</style>
