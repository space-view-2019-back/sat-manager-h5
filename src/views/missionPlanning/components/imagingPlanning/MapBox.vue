<template>
  <div class="map-box">
    <div id="imaging-map"></div>
    <div class="map-input-view">
      <el-input v-model="address" placeholder="地点搜索关键词" prefix-icon="el-icon-search" @input="querySearchAsync"/>
      <div class="map-input-list">
        <template v-for="(item, index) in tips">
          <div :key="index" class="map-item" @click="changeAddress(item)">
            <i class="el-icon-location"></i>
            <div class="map-item-text">
              <span class="map-item-info map-item-name">{{ item.name }}</span>
              <span class="map-item-last-info map-item-name"> {{ concatLocationDetail(item) }}</span>
            </div>
          </div>
        </template>
      </div>
    </div>
    <div class="map-table-view">
      <tags></tags>
    </div>
  </div>
</template>

<script>
import 'leaflet/dist/leaflet.css'
import 'leaflet-draw/dist/leaflet.draw.css'
import Tags from './Tags'
import TargetModel from '@/api/sat-task/targetModel'
import store from 'store/store'
// 取当前时间
import moment from 'moment'
// 高德经纬度转化
import gcoord from 'gcoord'
import L from 'leaflet'
// import * as Maps from '@/utils/map'
// 深拷贝
// import { cloneDeep } from 'lodash'

require('leaflet-draw')
let vm
export default {
  name: 'mapBox',
  data () {
    return {
      map: null,
      mapOpt: {
        zoom: 7,
        zoomControl: false,
        center: [22.67, 114.18],
        render: L.canvas(),
        crs: L.CRS.EPSG3857
      },
      address: null,
      apiInfoMap: new Map(), /* key-高德接口返回的错误码 value-错误码对应的错误信息 */
      tips: [], /* 地点输入提示返回的结果 */
      timeout: null, /* 搜索框延时防抖定时器 */
      markerDomObjArr: [], // 地图定位地点
      manualList: [] // 手动绘制的图形
    }
  },
  components: {
    Tags
  },
  created () {
    vm = this
  },
  mounted () {
    vm.initMap()
    // store.commit('leafletMap/SET_LEAFLET_MAP', this.map)
    // document.body.addEventListener('click', (e) => {
    //   console.log(e.target)
    //   this.tips = []
    // })
  },
  computed: {
    concatLocationDetail () {
      return function (location) {
        const {
          pname = '未知省份',
          cityname = '未知市',
          adname = '未知区',
          address = '未知街道'
        } = location
        if (!address || !address.length) {
          return `${pname}-${cityname}-${adname}`
        }
        return `${pname}-${cityname}-${adname}-${address}`
      }
    }
  },
  methods: {
    // 地点搜索
    changeAddress (tip) {
      this.tips = []
      this.address = null
      // 将高德地图返回的GCJ-02加密经纬度转换为WSG84坐标系下GPS标准经纬度
      let { location } = tip
      if (location.length === 0) {
        this.$message.warning('无所选位置经纬度信息！')
        return
      }
      let splitArr = location.split(',')
      let latitude = splitArr[1]
      let longitude = splitArr[0]
      let result = gcoord.transform([longitude, latitude], // 经纬度坐标
        gcoord.GCJ02, // 当前坐标系
        gcoord.WGS84 // 目标坐标系
      )
      tip.location = result
      this.onClickLocation(tip)
    },
    onClickLocation (tip) {
      let location = tip.location
      let maxZoom = this.map.getMaxZoom()
      let latLng = [location[1], location[0]]
      let marker = L.marker(latLng)
      marker.bindPopup(tip.name).openPopup()
      marker.addTo(this.map)
      this.map.flyTo(latLng, maxZoom, {})
    }, // 地图搜索
    querySearchAsync (queryString) {
      const params = {
        key: 'cafb6f8ddc1be4639341d42f6d85adbe',
        keywords: this.address,
        city: '0755',
        citylimit: true,
        datatype: 'all',
        output: 'JSON'
      }
      clearTimeout(this.timeout)
      this.timeout = setTimeout(async () => {
        const data = await TargetModel.getAddressSearch(params)
        const { data: { pois = [] } } = data
        console.log(data, pois)
        if (pois.length < 1) {
          this.$message.warning('要搜索的地址不存在')
          this.tips = []
          return
        }
        this.tips = pois.slice(0, 5)
      }, 1000 * Math.random())
    }, // 初始化地图
    initMap () {
      vm.map = L.map('imaging-map', vm.mapOpt)
      L.drawLocal.draw.handlers.polyline = {
        tooltip: {
          start: '点击地图开始画线',
          cont: '继续选择',
          end: '双击完成绘制'
        }
      }
      L.drawLocal.draw.handlers.polygon = {
        tooltip: {
          start: '点击地图开始绘制多边形',
          cont: '继续选择',
          end: '点击起点完成绘制'
        }
      }
      L.tileLayer('https://t4.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c').addTo(vm.map)
      L.tileLayer('https://t4.tianditu.gov.cn/DataServer?T=cva_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c').addTo(vm.map)
      let drawnItems = new L.FeatureGroup()
      vm.map.addLayer(drawnItems)
      let drawControl = new L.Control.Draw({
        draw: { // 禁用圆形 定位 圆圈
          polyline: false,
          marker: false,
          circle: false,
          circlemarker: false
        },
        edit: {
          featureGroup: drawnItems
        }
      })
      vm.map.addControl(drawControl)

      const data = JSON.parse(localStorage.getItem('targetTable')) || []
      data.forEach(v => {
        if (v.layerType === 'polygon') {
          // 绘制多边形
          console.log(v.list)
          const node = L.polygon([v.list], { color: '#ff0000', weight: 1 }).addTo(vm.map).bindPopup(v.targetArea)
          vm.manualList.push(node)
        }
        if (v.layerType === 'rectangle') {
          // 绘制正方形
          const node = L.rectangle(v.list, { color: '#ff0000', weight: 1 }).addTo(vm.map).bindPopup(v.targetArea)
          vm.manualList.push(node)
        }
      })
      store.dispatch('imagingPlanning/setManual', vm.manualList)
      // var polygon = L.polygon(latlngs, {color: 'red'}).addTo(vm.map)
      // // manualList
      // vm.map.fitBounds(polygon.getBounds())

      vm.map.on(L?.Draw.Event.CREATED, function (event) {
        let layer = event.layer
        drawnItems.addLayer(layer)
      })
      vm.map.on(L?.Draw.Event.CREATED, function (e) {
        const {
          layer,
          layerType,
          layer: {
            _leaflet_id = null,
            _latlngs
          }
        } = e
        let item = {}
        const createTime = moment().format('YYYY-MM-DD HH:mm:ss')
        if (layerType === 'rectangle' || layerType === 'polygon') {
          // 画的是 正方形 或者多边形
          const arr = []
          _latlngs[0].forEach(v => {
            const newArr = [v.lat, v.lng]
            console.log(newArr)
            arr.push(newArr)
          })
          item = {
            _leaflet_id,
            targetArea: '临时目标' + _leaflet_id,
            createTime,
            list: arr,
            layerType
          }
        }

        vm.manualList.push(layer)
        store.dispatch('imagingPlanning/setManual', vm.manualList)

        const data = JSON.parse(localStorage.getItem('targetTable')) || []
        const items = [...data, item]
        store.dispatch('imagingPlanning/setTarget', items)
        localStorage.setItem('targetTable', JSON.stringify(items))
        vm.map.addLayer(layer)
      })
      // 删除地图片事件
      vm.map.on('draw:deleted', function (e) {
        const { layers: { _layers = null } } = e
        let key = ''
        if (_layers) {
          for (const keyId in _layers) {
            key += keyId
          }
          const data = JSON.parse(localStorage.getItem('targetTable')) || []
          const manual = vm.manualList
          for (let i = 0; i <= data.length; i++) {
            if (data[i]._leaflet_id === +key) {
              data.splice(i, 1)
              manual.splice(i, 1)
              store.dispatch('imagingPlanning/setManual', manual)
              store.dispatch('imagingPlanning/setTarget', data)
              localStorage.setItem('targetTable', JSON.stringify(data))
              break
            }
          }
        }
      })
    }
  }
}
</script>

<style lang="scss">
.map-box {
  width: 100%;
  height: calc(100% - 116px);
  position: relative;

  #imaging-map {
    width: 100%;
    height: 100%;
  }

  .map-input-view {
    position: absolute;
    top: 20px;
    left: 60px;
    z-index: 999;

    .el-input {
      width: 320px;
    }
  }

  .map-input-list {
    padding: 0 10px;
    width: 300px;
    background-color: #FFFFFF;
    border-bottom-right-radius: 14px;
    border-bottom-left-radius: 14px;

    .map-item {
      display: flex;
      align-items: center;
      overflow: hidden;
      padding: 10px 0;

      .el-icon-location {
        font-size: 18px;
        margin-right: 10px;
      }

      .map-item-text {
        .map-item-name {
          display: block;
          font-size: 16px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-weight: bold;
          width: 100%;
        }

        .map-item-last-info {
          font-size: 12px;
          opacity: .8;
          font-weight: 400;
        }
      }
    }
  }

  .map-table-view {
    position: absolute;
    top: 20px;
    right: 60px;
    z-index: 999;
    background-color: rgba(255, 255, 255, .9);
    box-shadow: 0 0 50px 2px rgba(0, 0, 0, 0.3);
    padding: 20px;
    width: 520px;
  }

  //.leaflet-control-container {
  //  .leaflet-left {
  //    left: calc(100% - 664px);
  //  }
  //  .leaflet-top {
  //    top: 20px;
  //  }
  //}
}

.sr-only {
  display: none;
}
</style>
