/*
 绘制面
 */
import * as Cesium from 'cesium'
import * as turf from '@turf/turf'
import Entity from './Entity'
import bus from 'utils/bus'
import moment from 'moment'
import { dropRight } from 'lodash'

const LEFT_CLICK = Cesium.ScreenSpaceEventType.LEFT_CLICK
const RIGHT_CLICK = Cesium.ScreenSpaceEventType.RIGHT_CLICK
const MOUSE_MOVE = Cesium.ScreenSpaceEventType.MOUSE_MOVE
const LEFT_DOUBLE_CLICK = Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK

const colorArr = [
  Cesium.Color.fromCssColorString('rgba(126,22,151,0.7)'),
  Cesium.Color.fromCssColorString('rgba(32,201,151,0.7)'),
  Cesium.Color.fromCssColorString('rgba(186,200,255,0.7)'),
  Cesium.Color.fromCssColorString('rgba(195,74,154,0.7)'),
  Cesium.Color.fromCssColorString('rgba(153,233,242,0.7)')
]
// 绘制面
export default class DaChDraw {
  // 初始化
  constructor (viewer = null, options = { singleMode: false }) {
    if (!viewer) {
      throw new Error('请传入cesium实例!')
    }
    this.viewer = viewer
    // 画的最后一个面
    this._polygonLast = null
    // 画的面所有点
    this._polygonList = []
    // 活动点
    this._position = []
    // 最后一个活动点
    this._positionLast = null
    // 通过加载geojson显示的面
    this._polygonJson = []
    // 绘制当前面的所有点集合
    this._pointList = []
    // 是否显示面积
    this._isShowArea = false
    // 保存所有通过该插件绘制的
    this._polygonMap = new Map()
    // 通过加载geojson显示的图形
    this._geoMap = new Map()
    // 回显的图形
    this._echoMap = new Map()
    // 绘制的图形
    this._drawMap = new Map()
    this.entity = new Entity(viewer)
    // 测量
    this._resultTip = null
    // 测量所保存的实体
    this._resultTipArr = []
    this.handler = new Cesium.ScreenSpaceEventHandler(this.viewer.canvas)
    const _serf = this
    // 是否开启单例模式，默认关闭 开启后在多个页面实例化都取到相同的DaChDraw 实例
    _serf.singleMode = null
    if (options.singleMode) {
      if (!DaChDraw.singleMode) {
        DaChDraw.singleMode = _serf
      }
      return DaChDraw.singleMode
    }
  }

  // 销毁鼠标事件
  destroy () {
    // 移除鼠标监听
    // this.handler.removeInputAction(LEFT_CLICK)
    // this.handler.removeInputAction(MOUSE_MOVE)
    // this.handler.removeInputAction(RIGHT_CLICK)
    // this.handler.removeInputAction(LEFT_DOUBLE_CLICK)
    this._position = []
    this._positionLast = null
    // this._polygonLast = null
    this._polygonJson = []
    this._polygonList = []
    this._pointList = []
    // if (this.handler) {
    // this.handler.destroy()
    // this.handler = null
    // }
  }

  // 开始绘制
  startDraw (showArea = this._isShowArea) {
    const _serf = this
    _serf._isShowArea = showArea
    // 鼠标点击
    _serf.handler.setInputAction(function (event) {
      // 获取当前点击坐标
      let earthPosition = _serf.viewer.scene.pickPosition(event.position)
      if (Cesium.defined(earthPosition)) {
        if (_serf._position.length === 0) {
          // 创建点击的第一个点
          _serf._positionLast = _serf.entity.createPoint(earthPosition)
          _serf._pointList.push(_serf._positionLast)
          _serf._position.push(earthPosition)
          var dynamicPositions = new Cesium.CallbackProperty(function () {
            return new Cesium.PolygonHierarchy(_serf._position)
          }, false)
          _serf._polygonList = _serf.entity.createPolygon(dynamicPositions)
          _serf._pointList.push(_serf._polygonList)
        }
        _serf._position.push(earthPosition)
        const pot = _serf.entity.createPoint(earthPosition)
        _serf._pointList.push(pot)
      }
    }, LEFT_CLICK)
    // 鼠标移动
    this.handler.setInputAction(function (event) {
      if (Cesium.defined(_serf._positionLast)) {
        // 如果已经存在了一个点，说明当前处于绘制状态
        // 获取移动后的最后一个位置 pickPosition获取笛卡尔坐标
        let newPosition = _serf.viewer.scene.pickPosition(event.endPosition)
        if (Cesium.defined(newPosition)) {
          _serf._positionLast.position.setValue(newPosition)
          _serf._position.pop()
          _serf._position.push(newPosition)
        }
      }
    }, MOUSE_MOVE)
    // 鼠标双击绘制完成
    _serf.handler.setInputAction(function (event) {
      if (_serf._pointList.length < 6) {
        console.log('两个点不能画多边形')
        _serf.breakDraw()
      } else {
        _serf.finishDraw()
      }
    }, LEFT_DOUBLE_CLICK)
    // 鼠标右键结束绘制
    _serf.handler.setInputAction(function (event) {
      _serf.breakDraw()
    }, RIGHT_CLICK)
  }

  // 结束绘制
  disrotyDraw () {
    // 移除鼠标监听
    this.handler.removeInputAction(LEFT_CLICK)
    this.handler.removeInputAction(MOUSE_MOVE)
    this.handler.removeInputAction(RIGHT_CLICK)
    this.handler.removeInputAction(LEFT_DOUBLE_CLICK)
    this.destroy()
  }

  // 绘制中断
  breakDraw () {
    const _serf = this
    _serf._pointList.forEach((entity) => {
      _serf.entity.remove(entity)
    })
    _serf.disrotyDraw()
  }

  // 绘制结束
  finishDraw () {
    const _serf = this
    _serf.entity.remove(_serf._positionLast)
    _serf.entity.remove(_serf._polygonList)
    // _serf._position.pop()
    _serf._position = dropRight(_serf._position, 2)
    _serf._position.unshift(_serf._position[_serf._position.length - 1])
    // _serf._position.pop()
    _serf._polygonLast = _serf.entity.createPolygon(_serf._position)
    const position = _serf.coordinates(
      _serf._position,
      _serf._position,
      'Polygon'
    )
    _serf._pointList.forEach((entity) => {
      _serf.entity.remove(entity)
    })
    // 绘制图形转geosjson
    let data = turf.polygon([position])
    // 绘制完成后显示面积
    if (_serf._isShowArea) {
      let area = (turf.area(data) / 1000000.0).toFixed(4) + '平方公里'
      _serf.entity.createLabel(
        area,
        _serf._position[_serf._position.length - 1]
      )
    }
    const { _id: id } = _serf._polygonLast
    const createTime = moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
    const polyObj = {
      id,
      data,
      createTime
    }
    this._polygonMap.set(id, polyObj)
    this._drawMap.set(id, polyObj)
    this.destroy()
    bus.$emit('finishDraw', { type: 'draw' })
  }

  cartesian2Degrees (cartesian) {
    const ellipsoid =
      this.viewer.scene.globe.ellipsoid || Cesium.Ellipsoid.WGS84
    let cartographic = Cesium.Cartographic.fromCartesian(cartesian, ellipsoid)
    let lat = Cesium.Math.toDegrees(cartographic.latitude)
    let lon = Cesium.Math.toDegrees(cartographic.longitude)
    let height = cartographic.height
    return {
      lat,
      lon,
      height
    }
  }

  coordinates (position, positions, type) {
    if (position instanceof Cesium.Cartesian3) {
      const coor = this.cartesian2Degrees(position)
      return [coor.lon, coor.lat, coor.height]
    } else if (positions instanceof Array) {
      const pts = []
      for (let p of positions) {
        const c = this.cartesian2Degrees(p)
        pts.push([c.lon, c.lat, c.height])
      }
      if (type === 'Polygon') {
        return pts
      } else {
        return [pts]
      }
    }
  }

  // 加载geojson显示图形
  getDraw (feat, style = {}) {
    let positions = []
    const coordinates = feat.geometry.coordinates[0]
    for (let c of coordinates) {
      positions.push({
        lon: c[0],
        lat: c[1],
        height: c[2]
      })
    }
    positions = positions.map((_) => {
      return Cesium.Cartesian3.fromDegrees(_.lon, _.lat, _.height)
    })
    return this.entity.createPolygon(positions, style)
  }

  loadGeoJson (geoList = [], type = '', style = []) {
    // 回显和手动绘制的图形
    if (type === 'draw') {
      geoList.forEach(v => {
        const feat = v.data
        const res = this.getDraw(feat)
        const { _id: id } = res
        const createTime = v.createTime || moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
        const targetArea = v.targetArea || null
        const polyObj = {
          id,
          data: feat,
          createTime,
          targetArea
        }
        this._polygonMap.set(id, polyObj)
        this._drawMap.set(id, polyObj)
      })
      bus.$emit('finishDraw', { type: 'draw' })
    } else if (type === 'echo') {
      console.log('huill ')
      // 回显的图形
      const arr = []
      // const ids = []
      geoList.forEach((v, index) => {
        let style = {}
        if (index > colorArr.length) {
          style = {
            materialColor: colorArr[0]
          }
        } else {
          style = {
            materialColor: colorArr[index]
          }
        }
        const feat = v.data
        const res = this.getDraw(feat, style)
        const { _id: id } = res
        const createTime = v.createTime || moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
        const targetArea = v.targetArea || null
        const polyObj = {
          id,
          data: feat,
          createTime,
          targetArea
        }
        arr.push(polyObj)
      })
      const mapId = this.generateId()
      this._polygonMap.set(mapId, arr)
      this._echoMap.set(mapId, arr)
    }
  }

  loadJsons (feats = []) {
    // 回显的图形
    const arr = []
    let OldId
    feats.forEach(v => {
      const feat = v.data
      let polyObj = {}
      const ids = []
      const { id: idn } = v
      OldId = idn
      feat.forEach((item, index) => {
        let style = {}
        if (index > colorArr.length) {
          style = {
            materialColor: colorArr[0]
          }
        } else {
          style = {
            materialColor: colorArr[index]
          }
        }
        const res = this.getDraw(item, style)
        const { _id: id } = res
        const createTime = item.createTime || moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
        const targetArea = item.targetArea || null
        polyObj = {
          id,
          data: item,
          createTime,
          targetArea
        }
        ids.push(id)
        arr.push(polyObj)
      })
      v.ids = ids
    })
    this._polygonMap.set(OldId, arr)
    this._echoMap.set(OldId, arr)
    bus.$emit('finishDraw', {
      type: 'echo',
      feats
    })
  }

  generateId () {
    return (Math.random() * 10000000).toString(16).substr(0, 4) + '-' + (new Date()).getTime() + '-' + Math.random().toString().substr(2, 5)
  }

  // 根据ID控制实体显隐
  viewImplicit (ids = [], type = '') {
    const _serf = this
    const entityIds = []
    if (type === 'draw') {
      // 手动绘制与回显本地的
      for (let m of _serf._drawMap) {
        entityIds.push(m[0])
      }
      entityIds.forEach(id => {
        const index = ids.map(v => v).indexOf(id)
        const entity = _serf.entity.withIdGainEntity(id)
        if (index >= 0) {
          if (!entity.show) {
            entity.show = true
          }
        } else {
          entity.show = false
        }
      })
    } else if (type === 'echo') {
      // 回显的分析结果
      const data = _serf._echoMap.values()
      for (let m of data) {
        m.forEach(v => entityIds.push(v?.id))
      }
      entityIds.forEach(id => {
        const index = ids.map(v => v).indexOf(id)
        const entity = _serf.entity.withIdGainEntity(id)
        if (index >= 0) {
          if (!entity.show) {
            entity.show = true
          }
        } else {
          entity.show = false
        }
      })
    }
  }

  removeAll () {
    this._drawMap.clear()
    this.entity.removeAll()
  }

  removeOne (id) {
    this._drawMap.delete(id)
    this.remove(id)
  }

  remove (id) {
    const entity = this.entity.withIdGainEntity(id)
    this.entity.remove(entity)
    this._polygonMap.delete(id)
  }

  removeEcho (id) {
    this._echoMap.delete(id)
  }

  removeResultOne (id) {
    this.remove(id)
    // this._echoMap.clear()
  }

  /*
   * 测距离方法
   */
  drawLine () {
    const _serf = this
    let lon = null
    let lat = null
    const pointArr = []
    let floatingPoint = null
    console.log(floatingPoint)
    // 鼠标点击
    _serf.viewer.scene.screenSpaceCameraController.enableRotate = false // 锁定相机
    _serf._resultTip = _serf.entity.createMsgTip()
    _serf.handler.setInputAction(function (event) {
      // 获取当前点击坐标
      // console.log(_serf.viewer.scene.globe.pick(_serf.viewer.camera.getPickRay(event.position), _serf.viewer.scene))
      let pRadians = _serf.viewer.scene.pickPosition(event.position)
      let distances
      if (Cesium.defined(pRadians)) {
        // 创建点击的第一个点
        let cartographic = Cesium.Cartographic.fromCartesian(pRadians)
        let longitude = Cesium.Math.toDegrees(cartographic.longitude)
        let latitude = Cesium.Math.toDegrees(cartographic.latitude)
        // 创建第一个点
        //
        if (!lat) {
          distances = '0'
        } else {
          const from = turf.point([lon, lat])
          const to = turf.point([longitude, latitude])
          const options = { units: 'kilometers' }
          const distance = turf.distance(from, to, options)
          distances = distance.toFixed(4) + '公里'
          // entity.label = _serf.entity.getLabel(distance.toFixed(4) + '公里')
        }
        lon = longitude
        lat = latitude
        //
        // pointArr.push(pRadians)
        // pointArr.push(pRadians.clone())
        if (!floatingPoint) {
          floatingPoint = _serf.entity.createPoint(pRadians, distances)
          _serf._resultTipArr.push(floatingPoint)
          pointArr.push(pRadians)
          let dynamicPositions = new Cesium.CallbackProperty(function () {
            return pointArr
          }, false)
          _serf._resultTipArr.push(_serf.entity.createLine(dynamicPositions))
        }
        _serf._resultTipArr.push(_serf.entity.createPoint(pRadians, distances))
        pointArr.push(pRadians)
      }
    }, LEFT_CLICK)
    // 鼠标移动
    _serf.handler.setInputAction(function (event) {
      let newPosition = _serf.viewer.scene.pickPosition(event.endPosition)
      if (Cesium.defined(floatingPoint)) {
        if (Cesium.defined(newPosition)) {
          floatingPoint.position.setValue(newPosition)
          pointArr.pop()
          pointArr.push(newPosition)
        }
        _serf.entity.showTip(
          _serf._resultTip,
          true,
          newPosition,
          '鼠标右键结束'
        )
      } else {
        _serf.entity.showTip(
          _serf._resultTip,
          true,
          newPosition,
          '点击地图'
        )
      }
    }, MOUSE_MOVE)
    // 鼠标右键结束绘制
    _serf.handler.setInputAction(function (event) {
      _serf.entity.remove(_serf._resultTip)
      // _serf.entity.remove(_serf._resultTipArr[_serf._resultTipArr.length])
      pointArr.pop() // 最后一个点无效
      _serf.viewer.scene.screenSpaceCameraController.enableRotate = true // 解锁相机
      lon = null
      lat = null
      floatingPoint = null
      _serf.disrotyDraw()
    }, RIGHT_CLICK)
  }

  removeMeasurement () {
    this._resultTipArr.forEach(entity => this.entity.remove(entity))
  }

  // 结束测量
  removeTip () {
    if (this._resultTip) this.entity.remove(this._resultTip)
  }
}
