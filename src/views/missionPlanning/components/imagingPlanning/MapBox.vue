<template>
  <div class="map-box">
    <div id="imaging-map"></div>
    <div class="map-input-view">
      <el-input
        v-model="address"
        placeholder="地点搜索关键词"
        prefix-icon="el-icon-search"
        @input="querySearchAsync"
      />
      <div class="map-input-list">
        <template v-for="(item, index) in tips">
          <div :key="index" class="map-item" @click="changeAddress(item)">
            <i class="el-icon-location"></i>
            <div class="map-item-text">
              <span class="map-item-info map-item-name">{{ item.name }}</span>
              <span class="map-item-last-info map-item-name">
                {{ concatLocationDetail(item) }}</span
              >
            </div>
          </div>
        </template>
      </div>
    </div>

    <div class="map-table-view">
      <div class="tab-btn" @click="isClose = !isClose">{{ isClose?'展开':'收缩' }}</div>
      <div class="map-table-view-box" :class="isClose ? 'map-close':''">
        <tags @deleteResult="deleteResult"></tags>
      </div>
    </div>
  </div>
</template>

<script>
import 'leaflet/dist/leaflet.css'
import 'leaflet-draw/dist/leaflet.draw.css'
import Tags from './TagsLeafet'
import TargetModel from '@/api/sat-task/TargetModel'
import store from 'store/store'
// 取当前时间
import moment from 'moment'
// 高德经纬度转化
import gcoord from 'gcoord'
import L from 'leaflet'
// 解决JSON转化的对象里的子项存在循环引用问题
// import circularJSON from 'circular-json'
// import { parse, stringify } from 'flatted'
import { mapGetters } from 'vuex'
import { cloneDeep } from 'lodash'
// import * as Maps from '@/utils/map'
// 深拷贝
// import { cloneDeep } from 'lodash'

require('leaflet-draw')

const obj = {
  startAreaGeoJson: '开始可见',
  endAreaGeoJson: '结束可见',
  visibleAreaGeoJson: '可见区域'
}
const colors = {
  startAreaGeoJson: '#20c997',
  endAreaGeoJson: '#bac8ff',
  visibleAreaGeoJson: '#99e9f2'
}

let vm
export default {
  name: 'mapBox',
  data () {
    return {
      isClose: false,
      map: null, // leaflet挂载对象
      mapOpt: {
        zoom: 7,
        // + -放大缩小图标是否显示
        // zoomControl: false,
        // 默认显示区域
        center: [22.67, 114.18],
        // 渲染方式，canvas或svg
        render: L.canvas(),
        // leaflet瓦片加载的核心算法必然依赖项 官方默认给定值
        crs: L.CRS.EPSG3857
      },
      address: null, // 搜索地点
      apiInfoMap: new Map() /* key-高德接口返回的错误码 value-错误码对应的错误信息 */,
      tips: [] /* 地点输入提示返回的结果 */,
      timeout: null /* 搜索框延时防抖定时器 */,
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
  },
  computed: {
    ...mapGetters(['geoJsonList', 'resultList', 'targetTable', 'resultListAuto', 'planList']),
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
  watch: {
    geoJsonList (newData) {
      this.scribeGeoJson(newData)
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
      let result = gcoord.transform(
        [longitude, latitude], // 经纬度坐标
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
      // 跳转到指定坐标
      this.map.flyTo(latLng, maxZoom, {})
    },
    // 地图搜索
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
        const {
          data: { pois = [] }
        } = data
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
      L.drawLocal.draw.handlers.polygon = {
        tooltip: {
          start: '点击地图开始绘制多边形',
          cont: '继续选择',
          end: '点击起点完成绘制'
        }
      }
      // 加载地图 第一层为底图，第二层为地点说明
      L.tileLayer(
        'https://t4.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c'
      ).addTo(vm.map)
      L.tileLayer(
        'https://t4.tianditu.gov.cn/DataServer?T=cva_w&x={x}&y={y}&l={z}&tk=d5bfee021b7bd548a4c24cd3fe22031c'
      ).addTo(vm.map)
      let drawnItems = new L.FeatureGroup()
      vm.map.addLayer(drawnItems)
      // 插件配置
      let drawControl = new L.Control.Draw({
        draw: {
          // 禁用直线 圆形 定位 圆圈
          polyline: false,
          marker: false,
          circle: false,
          circlemarker: false
        },
        edit: {
          featureGroup: drawnItems
        }
      })
      // 挂载插件
      vm.map.addControl(drawControl)
      // 加载后显示保存到本地的图形，一般为用户上次操作留下的图形，用户可进行删除
      const data = this.targetTable
      data.forEach(v => {
        console.log(v)
        if (v.layerType === 'polygon') {
          // 绘制多边形
          const node = L.polygon([v.list], {
            color: '#ff0000',
            weight: 1
          })
            .addTo(vm.map)
            .bindPopup(v.targetArea)
          vm.manualList.push(node)
        }
        if (v.layerType === 'rectangle') {
          // 绘制正方形
          const node = L.rectangle(v.list, {
            color: '#ff0000',
            weight: 1
          })
            .addTo(vm.map)
            .bindPopup(v.targetArea)
          vm.manualList.push(node)
        }
      })
      store.dispatch('imagingPlanning/setManual', vm.manualList)

      this.initJson()
      // var polygon = L.polygon(latlngs, {color: 'red'}).addTo(vm.map)
      // // manualList
      // vm.map.fitBounds(polygon.getBounds())
      // 挂载两次，保证绘制事件正常执行
      vm.map.on(L?.Draw.Event.CREATED, function (event) {
        let layer = event.layer
        drawnItems.addLayer(layer)
      })
      // 绘制图形结束
      vm.map.on(L?.Draw.Event.CREATED, function (e) {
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
        let item = {}
        // 取当前时间 第三方库
        const createTime = moment().format('YYYY-MM-DD HH:mm:ss')
        if (layerType === 'rectangle' || layerType === 'polygon') {
          // 画的是 正方形 或者多边形
          const arr = []
          latlngs[0].forEach(v => {
            const newArr = [v.lat, v.lng]
            arr.push(newArr)
          })
          item = {
            _leaflet_id: leafletId,
            targetArea: '临时目标' + leafletId,
            createTime,
            list: arr,
            layerType,
            geoJson
          }
        }
        vm.manualList.push(layer)
        store.dispatch('imagingPlanning/setManual', vm.manualList)
        const data = JSON.parse(localStorage.getItem('targetTable')) || []
        const items = [...data, item]
        store.dispatch('imagingPlanning/setTarget', items)
        vm.map.addLayer(layer)
      })
      // 删除地图片事件
      vm.map.on('draw:deleted', function (e) {
        console.log(e)
        const {
          layers: { _layers = null }
        } = e
        let key = []
        if (_layers) {
          for (const keyId in _layers) {
            if (Object.prototype.hasOwnProperty.call(_layers, keyId)) {
              key.push(keyId)
            }
          }
          const data = JSON.parse(localStorage.getItem('targetTable')) || []
          const manual = vm.manualList
          key.forEach(v => {
            for (let i = 0; i <= data.length; i++) {
              if (data[i]._leaflet_id === +v) {
                data.splice(i, 1)
                manual.splice(i, 1)
                store.dispatch('imagingPlanning/setManual', manual)
                store.dispatch('imagingPlanning/setTarget', data)
                localStorage.setItem('targetTable', JSON.stringify(data))
                break
              }
            }
          })
        }
      })
      // 图形已编辑并保存
      vm.map.on('draw:edited', function (e) {
        // 图形移动或者形状改变时对数组里的对应图形数据进行替换
        const {
          layers: { _layers = null }
        } = e
        let key = ''
        if (_layers) {
          for (const keyId in _layers) {
            key += keyId
          }
          const data = JSON.parse(localStorage.getItem('targetTable')) || []
          const manual = vm.manualList
          const { _latlngs: latlngs = [] } = _layers[key]
          for (let i = 0; i <= data.length; i++) {
            if (data[i]._leaflet_id === +key) {
              // 更新图形的坐标
              const arr = []
              latlngs[0].forEach(v => {
                const newArr = [v.lat, v.lng]
                arr.push(newArr)
              })
              // 获取移动或者改变了大小之后的图形的最新数据进行替换
              data[i].list = arr
              manual[i] = _layers[key]
              store.dispatch('imagingPlanning/setManual', manual)
              store.dispatch('imagingPlanning/setTarget', data)
              break
            }
          }
        }
      })
      store.dispatch('imagingPlanning/setMap', vm.map)
    },
    // 删除结果
    deleteResult (list = []) {
      const data = cloneDeep(this.resultList)
      const data1 = cloneDeep(this.resultList)
      list.forEach(s => {
        const { id } = s
        this.resultListAuto.forEach(v => {
          if (v[id]) {
            console.log(v[id])
            v[id].forEach(s => {
              s?.remove()
            })
          }
        })
        // const
        data.forEach((v, index) => {
          if (v.id === id) {
            data1.splice(index, 1)
          }
        })
      })
      store.dispatch('imagingPlanning/setResultList', data1)
    },
    initJson () {
      const data = this.resultList
      console.log(data, 56)
      const arr = []
      const resultList = []
      if (data.length > 0) {
        for (let i = 0; i < data.length; i++) {
          const ids = []
          const itemObj = {}
          const itemArr = []
          const { id } = data[i]
          for (let j = 0; j < data[i].list.length; j++) {
            console.log(data[i].list[j])
            const item = L.geoJSON(data[i].list[j], {
              style: function (feature) {
                const color = colors[data[i].key]
                return { color }
              }
            })
              .bindPopup(function (layer) {
                return obj[data[i].key]
              })
              .addTo(vm.map)
            const { _leaflet_id: leafletId } = item
            itemArr.push(item)
            ids.push(leafletId)
          }
          data[i].ids = ids
          resultList.push(data[i])
          itemObj.id = this.$fun.getUUID()
          itemObj.list = itemArr
          const obj = { [id]: itemArr }
          arr.push(obj)
        }
        store.dispatch('imagingPlanning/setAuto', arr)
        store.dispatch('imagingPlanning/setResultList', resultList)
      }
    },
    // 显示再分析结果
    resultGeo (newData = [], id = null) {
      let index1 = -1
      const resultListAuto = cloneDeep(this.resultListAuto)
      resultListAuto.forEach((v, index) => {
        if (v[id]) {
          index1 = index
          v[id].forEach(s => {
            s?.remove()
          })
        }
      })
      const data = newData[0]
      const itemArr = []
      for (let i = 0; i < data.length; i++) {
        for (const key in data[i]) {
          if (Object.prototype.hasOwnProperty.call(data[i], key)) {
            if (key.indexOf('Json') !== -1) {
              const item = L.geoJSON(data[i][key], {
                style: function (feature) {
                  const color = colors[key]
                  return { color }
                }
              })
                .bindPopup(function (layer) {
                  return obj[key]
                })
                .addTo(vm.map)
              const { _leaflet_id: leafletId } = item
              // 保存分析成功后的绘制ID 用于回显使用
              item.drawId = leafletId
              itemArr.push(item)
            }
          }
        }
      }
      if (index1 >= 0) {
        resultListAuto[index1][id] = itemArr
        store.dispatch('imagingPlanning/setAuto', resultListAuto)
      }
    },
    scribeGeoJson (datas = []) {
      console.log(datas)
      const data = datas[0]
      const feature = datas[1]
      if (data.length > 0) {
        // 获取当前分析结果
        const resultList = cloneDeep(this.resultList) || []
        const arr = []
        for (let i = 0; i < data.length; i++) {
          const objArr = []
          const itemArr = []
          const ids = []
          for (const key in data[i]) {
            if (Object.prototype.hasOwnProperty.call(data[i], key)) {
              if (key.indexOf('Json') !== -1) {
                const item = L.geoJSON(data[i][key], {
                  style: function (feature) {
                    const color = colors[key]
                    return { color }
                  }
                })
                  .bindPopup(function (layer) {
                    return obj[key]
                  })
                  .addTo(vm.map)
                const { _leaflet_id: leafletId } = item
                // 保存分析成功后的绘制ID 用于回显使用
                item.drawId = leafletId
                itemArr.push(item)
                objArr.push(data[i][key])
                data[i].key = key
                ids.push(leafletId)
              }
            }
          }

          const id = this.$fun.getUUID()
          // itemObj.list = itemArr
          const obj = { [id]: itemArr }
          arr.push(obj)
          const createTime = moment().format('YYYY-MM-DD HH:mm:ss')
          data[i].list = objArr
          data[i].createTime = createTime
          data[i].id = id
          data[i].ids = ids
          data[i].feature = feature
          resultList.push(data[i])
        }
        // localStorage.setItem('resultList', JSON.stringify(resultList))
        store.dispatch('imagingPlanning/setResultList', resultList)
        store.dispatch('imagingPlanning/setAuto', arr)
      }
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
    background-color: #ffffff;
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
          opacity: 0.8;
          font-weight: 400;
        }
      }
    }
  }

  .map-table-view {
    position: absolute;
    top: 0;
    right: 10px;
    z-index: 999;
    background-color: rgba(255, 255, 255, 0.6);
    //box-shadow: 0 0 50px 2px rgba(0, 0, 0, 0.3);
    //padding: 20px;
    width: 520px;
    transition: all .5s;
    .map-table-view-box {
      padding: 20px;
      overflow: hidden;
      max-height: 800px;
      transition: all .5s;
    }
    .map-close {
      padding: 0!important;
      max-height: 0!important;
    }
    .tab-btn {
      text-align: center;
      background-color: #ffffff;
      cursor: pointer;
    }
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
