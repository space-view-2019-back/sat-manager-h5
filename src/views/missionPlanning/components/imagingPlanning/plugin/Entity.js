// 定义实体对象
import * as Cesium from 'cesium'

export default class Entitys {
  constructor (core) {
    this.entitys = core.entities
  }

  // 新增
  add (entity) {
    return this.entitys.add(entity)
  }

  // 删除
  remove (entity) {
    this.entitys.remove(entity)
  }

  // 移除所有
  removeAll () {
    this.entitys.removeAll()
  }

  // 创建实体类
  create () {
    return new Cesium.Entity()
  }

  // 根据ID获取实体类
  withIdGainEntity (id) {
    return this.entitys.getById(id)
  }

  getPoint () {
    return new Cesium.PointGraphics({
      pixelSize: 1,
      color: Cesium.Color.BLUE,
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 1
    })
  }

  getLine (positions, color, width = 1) {
    return new Cesium.PolylineGraphics({
      show: true,
      positions: positions,
      material: color,
      width
    })
  }

  getPolygon (position, style = {}) {
    return new Cesium.PolygonGraphics({
      show: true,
      hierarchy: position,
      material: style.materialColor || Cesium.Color.RED.withAlpha(0.5)
    })
  }

  // 创建点
  createPoint (position, label = null, point = true, billboard = false) {
    let entity = this.create()
    entity.position = position
    if (point) entity.point = this.getPoint()
    if (label) entity.label = this.getLabel(label)
    return this.add(entity)
  }

  // 创建线
  createLine (positions, oid = '', color = Cesium.Color.CHARTREUSE) {
    let entity = this.create()
    entity.position = positions
    entity.polyline = this.getLine(positions, color, 5)
    if (oid.length > 0) entity.oid = oid
    return this.add(entity)
  }

  // 创建面
  createPolygon (positions, style = {}) {
    const entity = this.create()
    entity.polygon = this.getPolygon(positions, style)
    return this.add(entity)
  }

  // 创建label
  createLabel (text, positions) {
    let entity = this.create()
    entity.label = this.getLabel(text)
    entity.position = positions
    return this.add(entity)
  }

  getLabel (text, offset) {
    return new Cesium.LabelGraphics({
      // 文字标签
      text: text,
      font: '14px sans-serif',
      fillColor: Cesium.Color.GOLD,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      outlineWidth: 2,
      showBackground: true,
      eyeOffset: new Cesium.Cartesian3(0, 0, -80),
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      pixelOffset: offset === undefined ? new Cesium.Cartesian2(10, 30) : offset
    })
  }

  /**
   * 提示信息实体
   * createMsgTip
   * showTip 控制器
   */
  createMsgTip () {
    this._resultTip = this.add({
      id: Cesium.createGuid(),
      label: {
        fillColor: Cesium.Color.YELLOW,
        showBackground: true,
        font: '14px monospace',
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -10)
      }
    })
    return this._resultTip
  }

  /**
   * 提示框
   * @param {*} bShow
   * @param {*} position
   * @param {*} message
   */
  showTip (label, bShow, position, message, effectOptions) {
    label.show = bShow
    if (bShow) {
      if (position) {
        label.position = position
      }
      if (message) {
        label.label.text = message
      }
      if (effectOptions) {
        for (let key in effectOptions) {
          if (label.key) {
            label.key = effectOptions[key]
          }
        }
      }
    }
  }
}

/**
 * 动态画实体
 */
export class EntityFactory {
  constructor (obj) {
    // 初始化
    this.options = null
    this.createLine(obj)
    return this.options
  }

  /**
   * 动态创建直线
   * @param {*} positions
   */
  createLine (opt) {
    this.options = {
      name: '直线',
      polyline: {
        show: true,
        positions: [],
        material: opt.material ? opt.material : Cesium.Color.CHARTREUSE,
        width: opt.width ? opt.width : 5,
        clampToGround: !!opt.clampToGround // 贴地
      }
    }
    this.positions = opt.positions
    // 实时更新polyline.positions
    // const _self = this
    // const _update = function () {
    //   return _self.positions
    // }
    // this.options.polyline.positions = new Cesium.CallbackProperty(_update, false)
  }
}
