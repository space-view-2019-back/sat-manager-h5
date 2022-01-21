/*
 绘制面
 */
import * as Cesium from 'cesium/Cesium'
import * as turf from '@turf/turf'
import Entity from './Entity'
import bus from 'utils/bus'
import moment from 'moment'
import { Message } from 'element-ui'
import store from 'store/store'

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

export default class DaChDraw {
  // 初始化
  constructor (viewer = null, options = { singleMode: false }) {
    if (!viewer) {
      throw new Error('请传入cesium实例!')
    }
    this.viewer = viewer
    // 当前面所有点
    this._position = []
    // 最后一个活动点
    this._positionLast = null
    // 第一次绘制的图形
    this._shape = null
    // 绘制的所有实体
    this._entityList = []
    // 通过加载geojson显示的面
    this._polygonJson = []
    // 是否显示面积
    this._isShowArea = false
    // 通过加载geojson显示的图形
    this._geoMap = new Map()
    // 绘制的图形
    this._drawMap = new Map()
    this.entity = new Entity(this.viewer)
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

  // 结束
  destroy () {
    this._position = []
    this._positionLast = null
    this._shape = null
    this._entityList = []
    // this._resultTip = null
  }

  // 开始绘制
  startDraw (showArea = this._isShowArea) {
    const _serf = this
    _serf._isShowArea = showArea
    _serf._resultTip = _serf.entity.createMsgTip()
    // 鼠标点击
    _serf.handler.setInputAction(function (event) {
      // 获取当前点击坐标
      // let earthPosition = _serf.viewer.scene.pickPosition(event.position)
      let earthPosition = _serf.screenToWorld(event.position)
      if (Cesium.defined(earthPosition)) {
        if (_serf._position.length === 0) {
          // 创建点击的第一个点
          _serf._positionLast = _serf.entity.createPoint(earthPosition)
          _serf._position.push(earthPosition)
          let dynamicPositions = new Cesium.CallbackProperty(function () {
            return new Cesium.PolygonHierarchy(_serf._position)
          }, false)
          _serf._shape = _serf.entity.createPolygon(dynamicPositions)
          _serf._entityList.push(_serf._positionLast)
          _serf._entityList.push(_serf._shape)
        }
        _serf._position.push(earthPosition)
        const pot = _serf.entity.createPoint(earthPosition)
        _serf._entityList.push(pot)
      }
    }, LEFT_CLICK)
    // 鼠标移动
    this.handler.setInputAction(function (event) {
      let newPosition = _serf.screenToWorld(event.endPosition)
      if (Cesium.defined(_serf._positionLast)) {
        // 如果已经存在了一个点，说明当前处于绘制状态
        // 获取移动后的最后一个位置 pickPosition获取笛卡尔坐标
        // let newPosition = _serf.viewer.scene.pickPosition(event.endPosition)
        if (Cesium.defined(newPosition)) {
          _serf._positionLast.position.setValue(newPosition)
          _serf._position.pop()
          _serf._position.push(newPosition)
        }
        _serf.entity.showTip(
          _serf._resultTip,
          true,
          newPosition,
          '鼠标双击取消，右键结束绘制'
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
      _serf.breakDraw()
    }, LEFT_DOUBLE_CLICK)
    // 鼠标双击绘制完成
    _serf.handler.setInputAction(function (event) {
      if (_serf._position.length <= 3) {
        _serf.breakDraw()
      } else {
        _serf.finishDraw()
      }
    }, RIGHT_CLICK)
  }

  // 绘制中断
  breakDraw () {
    const _serf = this
    _serf._entityList.forEach((entity) => {
      _serf.entity.remove(entity)
    })
    _serf.entity.remove(_serf._resultTip)
    // 移除鼠标监听
    this.handler.removeInputAction(LEFT_CLICK)
    this.handler.removeInputAction(MOUSE_MOVE)
    this.handler.removeInputAction(RIGHT_CLICK)
    this.handler.removeInputAction(LEFT_DOUBLE_CLICK)
    _serf.destroy()
  }

  // 绘制结束
  finishDraw () {
    const _serf = this
    _serf.entity.remove(_serf._positionLast)
    _serf.entity.remove(_serf._shape)
    // _serf.entity.remove(_serf._resultTip)
    _serf._position.pop()
    _serf._position.unshift(_serf._position[_serf._position.length - 1])
    _serf._polygonLast = _serf.entity.createPolygon(_serf._position)
    const position = _serf.coordinates(
      _serf._position,
      _serf._position,
      'Polygon'
    )
    // 绘制图形转geosjson
    let data = turf.polygon([position])
    let area = (turf.area(data) / 1000000.0).toFixed(4)
    // 绘制完成后显示面积
    // if (_serf._isShowArea) {
    //   let area = (turf.area(data) / 1000000.0).toFixed(4) + '平方公里'
    //   _serf.entity.createLabel(
    //     area,
    //     _serf._position[_serf._position.length - 1]
    //   )
    // }
    if (parseInt(area) > 200000) {
      Message.warning('当前绘制面积较大，请勿提交分析！')
    }
    const createTime = moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
    const { _id: id } = _serf._polygonLast
    const polyObj = {
      id,
      data,
      createTime
    }
    this._drawMap.set(id, polyObj)
    // 去掉所有绘制的点
    _serf._entityList.forEach((entity) => {
      _serf.entity.remove(entity)
    })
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

  // 加载geojson显示图形
  loadGeoJson (geoList = [], type = '', style = [], id1) {
    // 回显和手动绘制的图形
    if (type === 'draw') {
      geoList.forEach((v) => {
        const feat = v.data
        const res = this.getDraw(feat)
        const { _id: id } = res
        const createTime =
          v.createTime || moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
        const targetArea = v.targetArea || null
        const polyObj = {
          id,
          data: feat,
          createTime,
          targetArea
        }
        this._drawMap.set(id, polyObj)
      })
      bus.$emit('finishDraw', { type: 'draw' })
    } else if (type === 'echo') {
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
        const startTime =
          v.startTime || moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
        const endTime =
          v.endTime || moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
        const cloudData = v.cloudData || {}
        const duration = v.duration || 0
        const targetArea = v.targetArea || null
        const polyObj = {
          id,
          data: feat,
          startTime,
          targetArea,
          endTime,
          duration,
          cloudData
        }
        this._drawMap.set(id, polyObj)
        arr.push(polyObj)
      })
      const mapId = id1 || this.generateId()
      this._geoMap.set(mapId, arr)
    }
  }

  loadJsons (feats = []) {
    // 回显的图形
    const arr = []
    let OldId
    feats.forEach((v) => {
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
        const createTime =
          item.createTime || moment().format('YYYY-MM-DD HH:mm:ss') // 当前时间
        const targetArea = item.targetArea || null
        polyObj = {
          id,
          data: item,
          createTime,
          targetArea
        }
        ids.push(id)
        arr.push(polyObj)
        this._drawMap.set(id, polyObj)
      })
      v.ids = ids
    })
    this._drawMap.set(OldId, arr)
    bus.$emit('finishDraw', {
      type: 'echo',
      feats
    })
  }

  generateId () {
    return (
      (Math.random() * 10000000).toString(16).substr(0, 4) +
      '-' +
      new Date().getTime() +
      '-' +
      Math.random()
        .toString()
        .substr(2, 5)
    )
  }

  // 根据ID控制实体显隐
  viewImplicit (ids = [], type) {
    const _serf = this
    let entityIds = []
    // 手动绘制与回显本地的
    for (let m of _serf._drawMap) {
      entityIds.push(m[0])
    }
    entityIds = entityIds.filter(id => id)
    entityIds.forEach((id) => {
      const index = ids.map((v) => v).indexOf(id)
      const entity = _serf.entity.withIdGainEntity(id)
      if (!entity) return
      if (index >= 0) {
        if (!entity.show) {
          entity.show = true
        }
      } else {
        entity.show = false
      }
    })
  }

  removeAll () {
    this._drawMap.forEach(item => {
      const { id } = item
      if (id) this.remove(id)
    })
    this._drawMap.clear()
    // this.entity.removeAll()
  }

  remove (id) {
    const entity = this.entity.withIdGainEntity(id)
    this.entity.remove(entity)
    this._drawMap.delete(id)
    this._geoMap.delete(id)
  }

  // 移除多个实体
  removeList (idx) {
    const _serf = this
    const list = store.getters.planList
    const res = list.filter(v => v.id === idx)
    if (res.length > 0) {
      const { ids } = res[0]
      ids.forEach(v => {
        const entity = this.entity.withIdGainEntity(v)
        _serf.entity.remove(entity)
        _serf._drawMap.delete(v)
      })
    }
  }

  /*
   * 测距离方法
   */
  drawLine (type = 'line') {
    const _serf = this
    _serf.disrotyDraw()
    let lon = null
    let lat = null
    let pointArr = []
    let floatingPoint = null
    // 鼠标点击
    _serf.viewer.scene.screenSpaceCameraController.enableRotate = false // 锁定相机
    _serf._resultTip = _serf.entity.createMsgTip()
    _serf.handler.setInputAction(function (event) {
      // 获取当前点击坐标
      // let sss = _serf.viewer.scene.pickPosition(event.position)
      let pRadians = _serf.screenToWorld(event.position)
      let distances
      if (Cesium.defined(pRadians)) {
        if (_serf._position.length === 0) {
          // 创建点击的第一个点
          let cartographic = Cesium.Cartographic.fromCartesian(pRadians)
          let longitude = Cesium.Math.toDegrees(cartographic.longitude)
          let latitude = Cesium.Math.toDegrees(cartographic.latitude)
          if (!lat) {
            distances = '0'
          } else {
            if (type === 'line') {
              const from = turf.point([lon, lat])
              const to = turf.point([longitude, latitude])
              const options = { units: 'kilometers' }
              const distance = turf.distance(from, to, options)
              distances = distance.toFixed(4) + '公里'
              bus.$emit('finishDraw', {
                type: 'distances',
                distances
              })
            }
            // entity.label = _serf.entity.getLabel(distance.toFixed(4) + '公里')
          }
          lon = longitude
          lat = latitude

          if (!floatingPoint) {
            pointArr.push(pRadians)
            let dynamicPositions = new Cesium.CallbackProperty(function () {
              if (type === 'line') {
                // 测量距离
                return pointArr
              } else {
                // 测量面积
                return new Cesium.PolygonHierarchy(pointArr)
              }
            }, false)
            let entity
            if (type === 'line') {
              floatingPoint = _serf.entity.createPoint(pRadians, distances)
              entity = _serf.entity.createLine(dynamicPositions)
            } else {
              distances = null
              floatingPoint = _serf.entity.createPoint(pRadians)
              entity = _serf.entity.createPolygon(dynamicPositions)
            }
            _serf._resultTipArr.push(entity)
            _serf._resultTipArr.push(floatingPoint)
          }
          pointArr.push(pRadians)
          _serf._resultTipArr.push(_serf.entity.createPoint(pRadians, distances))
        }
      }
    }, LEFT_CLICK)
    // 鼠标移动
    _serf.handler.setInputAction(function (event) {
      // let newPosition = _serf.viewer.scene.pickPosition(event.endPosition)
      let newPosition = _serf.screenToWorld(event.endPosition)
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
        _serf.entity.showTip(_serf._resultTip, true, newPosition, '点击地图')
      }
    }, MOUSE_MOVE)

    // 鼠标右键结束绘制
    _serf.handler.setInputAction(function (event) {
      _serf.entity.remove(_serf._resultTip)
      _serf.entity.remove(floatingPoint)
      // _serf.entity.remove(_serf._resultTipArr[_serf._resultTipArr.length])
      pointArr.pop() // 最后一个点无效
      if (type === 'line') {
        _serf._resultTipArr.push(_serf.entity.createLine(pointArr))
      } else {
        if (pointArr.length >= 3) {
          pointArr.unshift(pointArr[pointArr.length - 1])
          _serf._resultTipArr.push(_serf.entity.createPolygon(pointArr))
          // 计算面积
          const position = _serf.coordinates(
            pointArr,
            pointArr,
            'Polygon'
          )
          let data = turf.polygon([position])
          let area = (turf.area(data) / 1000000.0).toFixed(4) + '平方公里'
          _serf._resultTipArr.push(_serf.entity.createPoint(pointArr[pointArr.length - 1], area))
        }
      }
      lon = null
      lat = null
      pointArr = []
      floatingPoint = null
      _serf.disrotyDraw()
    }, RIGHT_CLICK)
  }

  // 结束绘制
  disrotyDraw () {
    // 移除鼠标监听
    this.viewer.scene.screenSpaceCameraController.enableRotate = true // 解锁相机
    this.handler.removeInputAction(LEFT_CLICK)
    this.handler.removeInputAction(MOUSE_MOVE)
    this.handler.removeInputAction(RIGHT_CLICK)
    this.handler.removeInputAction(LEFT_DOUBLE_CLICK)
    this.destroy()
  }

  removeMeasurement () {
    this._resultTipArr.forEach((entity) => this.entity.remove(entity))
  }

  /**
   * 屏幕坐标转世界坐标
   */
  screenToWorld (position) {
    return this.viewer.scene.globe.pick(this.viewer.camera.getPickRay(position), this.viewer.scene)
  }

  // 结束测量
  removeTip () {
    if (this._resultTip) this.entity.remove(this._resultTip)
  }
}
