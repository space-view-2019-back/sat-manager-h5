import CVTools from './cvTool'
import MouseManager from './mouseManager'
import Entitys from './entitys.js'
import EntityFactory from './entityFactory'
import Handler from './handler'
import Primitives from './primitives'
import SatelliteCoverageSimulation from './SatelliteCoverageSimulation'
import SubscribeModel from 'api/sat-user/SubscribeModel'
import TleModel from 'api/sat-satellite/TleModel'
import store from 'store/store'
import { CesiumBillboard } from './Graphic'
// 查询地面站
// import api from 'api/sat-station/StationModel'

/**
 *封装卫星过境及扫描效果
 * */
export default class SatelliteTransit {
  constructor (v) {
    /**
     * 核心类
     */
    this.CoreV = v
    /**
     * 时钟
     */
    this.STClock = v.clock
    /**
     * 时间速率
     */
    this.STSpeed = 20
    /**
     * 卫星实体
     */
    this.satelliteAll = []
    /**
     * 通信
     */
    this.Transits = []
    /**
     * 工具
     */
    this.Tools = new CVTools()
    /**
     * mouseManager
     * 坐标转换
     */
    this.mouseManager = new MouseManager(v)
    // 实体对象
    this.entitys = new Entitys(v)
    // 图形
    this.Primitives = new Primitives(v)
    // 格式数据存储
    // 查看方式区分开 以免冲突
    this.passTime = []
    this.passTime_old = []
    // 刷新的时间
    this.renderTime = null
    // 拾取的对象
    this.pickedFeature = null
    // 标识符
    this.iden = true
    // 实体
    this.EntityObj = []
    // 线实体
    this.lineEntity = []
    this.angle1 = 20
    this.angle2 = 20
    this.angle3 = 2
    this.satelliteCoverageSimulationMap = {}
    // 是否绘制图形
    this.noEdit = true
  }

  /**
   * 初始化卫星过境
   */
  initST () {
    let _self = this
    _self.handlerAction = new Handler(_self.CoreV)
    // 单击事件
    _self.handlerAction.Action(function (e) {
      if (_self.noEdit) {
        try {
          if (!e.position) {
            return false
          }
          _self.pickedFeature = _self.mouseManager.piObj(e.position)
          if (_self.pickedFeature && _self.pickedFeature.id._id) {
            store.commit('imagingPlanning/SET_TIP_SHOW', {
              show: true,
              satellite: _self.pickedFeature.id._id
            })
          } else {
            store.commit('imagingPlanning/SET_TIP_SHOW', {
              show: false,
              satellite: null
            })
          }

          if (!Cesium.defined(_self.pickedFeature)) {
            return false
          }
          _self.iden = false // 点击事件改变标识符
        } catch (error) {
          console.log(error)
        }
      }
    }, _self.handlerAction.LEFT_CLICK)
    _self.handlerAction.Action(function (e) {
      _self.noEdit = true
    }, _self.handlerAction.RIGHT_CLICK)

    let entity = _self.CoreV.entities.add({
      label: {
        show: false,
        showBackground: true,
        font: '14px monospace',
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        verticalOrigin: Cesium.VerticalOrigin.TOP,
        pixelOffset: new Cesium.Cartesian2(15, 0)
      }
    })
    _self.handlerAction.Action(function (event) {
      // 获取位置的弧度表示
      if (_self.noEdit) {
        let pRadians = _self.CoreV.scene.pickPosition(event.position)
        if (!pRadians) return
        let cartographic = Cesium.Cartographic.fromCartesian(pRadians)
        let longitude = Cesium.Math.toDegrees(cartographic.longitude)
        let latitude = Cesium.Math.toDegrees(cartographic.latitude)
        // let hightitude = Cesium.Math.toDegrees(cartographic.height)
        // 转化笛卡尔坐标 为经纬度
        if (longitude) {
          entity.position = pRadians
          entity.label.show = true
          entity.label.text =
            'Lon: ' + (longitude + '').substr(0, 6) +
            '\nLat: ' + (latitude + '').substr(0, 6)
        } else {
          entity.label.show = false
        }
      }
    }, _self.handlerAction.LEFT_DOUBLE_CLICK)
    Cesium.SatelliteCoverageSimulation = SatelliteCoverageSimulation
    // 单击
    _self.removeST()
    _self.loadCZML().then(() => {
      // _self.viewImage()
    })
  }

  drawShape (positionData) {
    let shape
    // 当positionData为数组时绘制最终图，如果为function则绘制动态图
    let arr = typeof positionData.getValue === 'function' ? positionData.getValue(0) : positionData
    shape = this.CoreV.entities.add({
      name: 'Blue translucent, rotated, and extruded ellipse with outline',
      rectangle: {
        coordinates: new Cesium.CallbackProperty(function () {
          let obj = Cesium.Rectangle.fromCartesianArray(arr)
          return obj
        }, false),
        material: Cesium.Color.RED.withAlpha(0.5)
      }
    })

    return shape
  }

  async loadCZML () {
    // load数据
    let _self = this
    const res = await SubscribeModel.subscribableSatList()
    const { data: { info } } = res
    const satelliteIds = []
    const satelliteNames = []
    info.forEach(v => {
      satelliteNames.push(v.cnName)
      satelliteIds.push(v.id)
    })

    let res1 = await TleModel.getCzmlByCondition(satelliteIds)
    const { data } = res1
    _self.CoreV.dataSources
      .add(Cesium.CzmlDataSource.load(data))
      .then(function (dataSource) {
        _self.dataSource = dataSource
        for (let i = 0; i < satelliteNames.length; i++) {
          _self.satelliteAll.push(dataSource.entities.getById(satelliteNames[i]))
          _self.Transits.push(dataSource.entities.getById(satelliteNames[i]))
        }
        try {
          _self.scan()
          // _self.satelliteInfo()
          // _self.communication()
        } catch (e) {
          console.log(e)
        }
      })
  }

  /**
   * 回显图形
   * */
  viewImage (feat) {
    const coord = {
      lon: feat.geometry.coordinates[0],
      lat: feat.geometry.coordinates[1],
      height: feat.geometry.coordinates[2]
    }
    CesiumBillboard.fromDegrees(this.CoreV, coord)
    // let redRectangle = _self.CoreV.entities.add({
    //   name: '18号过境地点',
    //   rectangle: {
    //     coordinates: Cesium.Rectangle.fromDegrees(
    //       110.0,
    //       20.0,
    //       130.0,
    //       25.0
    //     ),
    //     material: Cesium.Color.RED.withAlpha(0.5)
    //   }
    // })
  }

  /**
   * 添加扫描物
   */

  async scan () {
    let _self = this
    if (_self.satelliteAll.length === 0) {
      return false
    }
    for (let i = 0; i < _self.satelliteAll.length; i++) {
      let cartesian = _self.satelliteAll[i].position.getValue(
        _self.STClock.currentTime
      )
      let positions = _self.mouseManager.worldToLonlat(cartesian)
      // _self.bindScan(positions, _self.satelliteAll[i])
      let _update = function () {
        let positions1 = _self.satelliteAll[i].position.getValue(
          _self.CoreV.clock.currentTime
        )
        let cartographic = _self.CoreV.scene.globe.ellipsoid.cartesianToCartographic(
          positions1
        )
        let lat = Cesium.Math.toDegrees(cartographic.latitude),
          lng = Cesium.Math.toDegrees(cartographic.longitude),
          hei = parseFloat(cartographic.height)
        return Cesium.Cartesian3.fromDegrees(lng, lat, hei)
      }
      _self.satelliteCoverageSimulationMap[
        _self.satelliteAll[i]?._id
        ] = new Cesium.SatelliteCoverageSimulation(_self.CoreV, {
        position: new Cesium.CallbackProperty(_update, false),
        angle1: _self.angle1,
        angle2: _self.angle2,
        areaType: _self.angle3,
        rotation: {
          heading: Cesium.Math.toRadians(0),
          pitch: Cesium.Math.toRadians(0),
          roll: Cesium.Math.toRadians(0)
        },
        color: {
          red: 0.43137254901960786,
          green: 0.9607843137254902,
          blue: 0,
          alpha: 0.8
        }
      })
      // satelliteCoverageSimulationMap[i].angle1 = 99
    }
    // 显示地面站
    // const res = await api.getStationList({})
    // const {
    //   data: {
    //     info = [],
    //     status
    //   }
    // } = res
    // if (status) {
    //   const czml = [
    //     {
    //       id: 'document',
    //       name: 'Basic CZML billboard and label',
    //       version: '1.0'
    //     }
    //   ]
    //   info.forEach(item => {
    //     const {
    //       longitude,
    //       latitude,
    //       name,
    //       id,
    //       labelOffset = '{"x":0,"y":20}'
    //     } = item
    //     let position = Cesium.Cartesian3.fromDegrees(longitude, latitude)
    //     const {
    //       x,
    //       y
    //     } = JSON.parse(labelOffset)
    //     const obj = {
    //       id,
    //       name,
    //       description: `<p>${name}</p>`,
    //       billboard: {
    //         scale: 1.5,
    //         show: true,
    //         verticalOrigin: 'CENTER',
    //         eyeOffset: {
    //           cartesian: [
    //             0, 0, 0
    //           ]
    //         },
    //         horizontalOrigin: 'CENTER',
    //         image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAACvSURBVDhPrZDRDcMgDAU9GqN0lIzijw6SUbJJygUeNQgSqepJTyHG91LVVpwDdfxM3T9TSl1EXZvDwii471fivK73cBFFQNTT/d2KoGpfGOpSIkhUpgUMxq9DFEsWv4IXhlyCnhBFnZcFEEuYqbiUlNwWgMTdrZ3JbQFoEVG53rd8ztG9aPJMnBUQf/VFraBJeWnLS0RfjbKyLJA8FkT5seDYS1Qwyv8t0B/5C2ZmH2/eTGNNBgMmAAAAAElFTkSuQmCC',
    //         pixelOffset: {
    //           cartesian2: [
    //             0, 0
    //           ]
    //         }
    //       },
    //       label: {
    //         fillColor: {
    //           rgba: [255, 255, 255, 255]
    //         },
    //         font: '12pt Lucida Console',
    //         horizontalOrigin: 'LEFT',
    //         pixelOffset: {
    //           cartesian2: [x, y]
    //         },
    //         style: 'FILL',
    //         text: name,
    //         showBackground: true,
    //         backgroundColor: {
    //           rgba: [112, 89, 57, 200]
    //         }
    //       },
    //       position: {
    //         cartesian: [
    //           position.x, position.y, position.z
    //         ]
    //       }
    //     }
    //     czml.push(obj)
    //   })
    //   console.log(czml)
    //   _self.CoreV.dataSources.add(Cesium.CzmlDataSource.load(czml))
    //   // console.log(position)
    // }
  }

  /**
   * 绑定扫描物
   */
  bindScan (positions, entityObj) {
    this.scanEntity = new EntityFactory({
      type: 'dynamicCylinder',
      data: {
        positions: positions,
        entity: entityObj,
        v: this.CoreV,
        // slices 多边形边数 当前为四边形
        cylinder: {
          legnth: 600000,
          slices: 4,
          bottomRadius: 600000 / 2
        }
      }
    })
    try {
      this.entitys.add(this.scanEntity)
    } catch (error) {
      console.log(error)
    }
  }

  /**
   * 清除飞行
   */
  removeST () {
    let _self = this
    if (_self.EntityObj.length === 0) {
      return false
    }
    _self.Tools.arrForEach(_self.EntityObj, function (entity, index) {
      _self.entitys.remove(entity)
    })
    _self.CoreV.dataSources.remove(_self.dataSource)
    _self.CoreV.clock.shouldAnimate = false
    _self.handlerAction.destroy()
    _self.handlerAction = null
    _self.EntityObj = []
  }

  // cesium 笛卡尔坐标系转WGS84坐标系
  getLolat (position) {
    if (position) {
      let gonPoints = []
      position.forEach((point, index) => {
        let cartesian = new Cesium.Cartesian3(
          point.x,
          point.y,
          point.z
        )
        let cartographic = Cesium.Cartographic.fromCartesian(
          cartesian
        )
        let lat = Cesium.Math.toDegrees(
          cartographic.latitude
        ).toFixed(6)
        let lng = Cesium.Math.toDegrees(
          cartographic.longitude
        ).toFixed(6)
        let alt = cartographic.height
        gonPoints.push(lng)
        gonPoints.push(lat)
      })
      return gonPoints
    } else {
      return []
    }
  }
}
