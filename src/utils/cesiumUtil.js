import globalFunction from 'utils/globalFunction'

/**
 * 获取相机位置和姿态
 * @param {*} viewer
 */
const getCameraPositionAndOrientation = (viewer) => {
  // 获取相机姿态
  const heading = viewer.scene.camera.heading
  const pitch = viewer.scene.camera.pitch
  const roll = viewer.scene.camera.roll
  const orientation = { heading, pitch, roll }
  // 获取相机位置
  const position = viewer.scene.camera.position.clone()
  return { position, orientation }
}

/**
 * 添加基站详情billboard
 */
const addBaseStationDetail = (viewer, entity) => {
  const {
    frequencyChannels,
    functions,
    stationDetails,
    name,
    providerName,
    altitude,
    id,
  } = entity.defParams
  const frequencyChannelsStr = frequencyChannels.join('/')
  const functionsStr = functions.join('/')
  const { minElevation, maxElevation } = stationDetails[0]
  const basePosition = entity.position.getValue()
  const { longitude, latitude } = cartesianToCartographic(basePosition)

  const stationBackground = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    name: '基站详情',
    position: basePosition,
    billboard: {
      image: require('images/bigScreen/station-online.png'),
      scale: 0.25,
      width: 1182,
      height: 1377,
      pixelOffset: new Cesium.Cartesian2(-147, -192),
      eyeOffset: new Cesium.Cartesian3(0, 0, 0, 0),
    },
  })
  stationBackground.addProperty('status')
  stationBackground.status = 'online'
  stationBackground.addProperty('defId')
  stationBackground.defId = id

  const right = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    name: '基站详情',
    position: basePosition,
    billboard: {
      image: require('images/bigScreen/right.png'),
      scale: 0.25,
      width: 88,
      height: 66,
      eyeOffset: new Cesium.Cartesian3(0, 0, -80, 0),
      pixelOffset: new Cesium.Cartesian2(-245, -294),
    },
  })

  const stationTitle = createLabelEntity(
    basePosition,
    new Cesium.Cartesian2(-266, -338),
    name,
    0.3,
    'bold 48px "Microsoft YaHei", sans-serif, "Helvetica Neue", Helvetica, Arial'
  )

  const stationTitleLength = calculateStringLength(name)
  // 移除字符串中的括号
  const providerNameEntity = createLabelEntity(
    basePosition,
    new Cesium.Cartesian2(-266 + stationTitleLength, -337),
    providerName,
    0.25,
    'bold 48px "Microsoft YaHei", sans-serif, "Helvetica Neue", Helvetica, Arial',
    new Cesium.Color(196 / 255, 196 / 255, 196 / 255, 1)
  )
  const lineTexts = [
    `经纬度：${longitude.toFixed(2)} , ${latitude.toFixed(2)}`,
    `高程：${altitude}`,
    `频段：${frequencyChannelsStr}`,
    `功能：${functionsStr}`,
    `仰角范围：${minElevation}° - ${maxElevation}°`,
    '在跟卫星：-',
  ]
  const mask = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    name: '背景',
    position: basePosition,
    billboard: {
      id: 'progress-billboard',
      image: createtRect(lineTexts),
      scale: 1,
      width: 276,
      height: 306,
      pixelOffset: new Cesium.Cartesian2(-152, -204),
      eyeOffset: new Cesium.Cartesian3(0, 0, 80, 0),
    },
  })
  mask.addProperty('lineTexts')
  mask.lineTexts = lineTexts

  const progress = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    name: '进度值',
    position: basePosition,
    billboard: {
      id: 'progress-billboard',
      image: createHtmlCanvas(0),
      scale: 0.9,
      width: 260,
      height: 30,
      pixelOffset: new Cesium.Cartesian2(-152, -76),
      eyeOffset: new Cesium.Cartesian3(0, 0, -80, 0),
    },
  })

  function createLabelEntity(basePosition, pixelOffset, text, scale, font, fillColor) {
    return new Cesium.Entity({
      id: globalFunction.getSnowFlakeId(),
      position: basePosition,
      label: {
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        pixelOffset: pixelOffset,
        eyeOffset: new Cesium.Cartesian3(0, 0, -8, 0),
        text: text,
        font:
          font ||
          '48px "Microsoft YaHei", sans-serif, "Helvetica Neue", Helvetica, Arial',
        showBackground: false,
        fillColor: fillColor || new Cesium.Color(1, 1, 1, 1),
        scale: scale,
      },
    })
  }

  return [stationBackground, right, stationTitle, providerNameEntity, mask, progress].map(
    (entity) => viewer.entities.add(entity)
  )
}

function calculateStringLength(str) {
  // 定义单个文字和单边括号的宽度
  const charWidth = 15
  const bracketWidth = 8

  // 使用正则表达式匹配所有文字（非括号字符）
  const textLength = (str.match(/[^\(\)\（\）]/g) || []).length * charWidth

  // 使用正则表达式匹配所有单边括号
  const bracketLength = (str.match(/[\(\)\（\）]/g) || []).length * bracketWidth

  // 计算总长度
  return textLength + bracketLength + 6
}

/**
 * svg画矩形
 */
export function createtRect(lineTexts) {
  // 如果存在progress-canvas 则移除
  let canvas = document.getElementById('progress-canvas')
  if (canvas) {
    canvas.remove()
  }
  canvas = document.createElement('canvas')

  // canvas设置id
  canvas.id = 'progress-canvas'
  canvas.width = 276
  canvas.height = 306
  const ctx = canvas.getContext('2d')

  // Set up shadow properties
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 4
  ctx.shadowBlur = 4
  ctx.shadowColor = 'rgba(0, 0, 0, 0.1)'

  // Draw the shape with shadow
  ctx.beginPath()
  ctx.moveTo(16, 0.5)
  ctx.lineTo(260, 0.5)
  ctx.quadraticCurveTo(268.56, 0.5, 275.5, 16)
  ctx.lineTo(275.5, 290)
  ctx.quadraticCurveTo(275.5, 298.56, 260, 305.5)
  ctx.lineTo(188.303, 305.5)
  ctx.lineTo(179.64, 302.939)
  ctx.lineTo(168.006, 300)
  ctx.lineTo(79.5863, 300)
  ctx.lineTo(67.5966, 303.134)
  ctx.lineTo(66.9142, 303.517)
  ctx.lineTo(59.3289, 305.5)
  ctx.lineTo(16, 305.5)
  ctx.quadraticCurveTo(7.43959, 305.5, 0.5, 290)
  ctx.lineTo(0.5, 16)
  ctx.quadraticCurveTo(0.5, 7.43959, 16, 0.5)
  ctx.closePath()
  ctx.fillStyle = '#1B1B1BAA'
  ctx.fill()

  lineTexts.forEach((e, index) => {
    // 文字
    ctx.fillStyle = '#fff'
    ctx.font = '12px Microsoft YaHei'
    ctx.fillText(e, 50, 120 + index * 24)
    // 圆
    ctx.beginPath()
    ctx.arc(40, 120 + index * 24 - 4, 2, 0, 2 * Math.PI, false) // 绘制圆的路径
    ctx.fillStyle = '#bde9e8' // 设置填充颜色
    ctx.fill() // 填充圆
    ctx.closePath()
  })
  ctx.shadowColor = 'rgba(0, 0, 0, 0)' // Reset shadow for the border
  ctx.beginPath()
  ctx.moveTo(16, 0.5)
  ctx.lineTo(260, 0.5)
  ctx.quadraticCurveTo(268.56, 0.5, 275.5, 16)
  ctx.lineTo(275.5, 290)
  ctx.quadraticCurveTo(275.5, 298.56, 260, 305.5)
  ctx.lineTo(188.303, 305.5)
  ctx.lineTo(179.64, 302.939)
  ctx.lineTo(168.006, 300)
  ctx.lineTo(79.5863, 300)
  ctx.lineTo(67.5966, 303.134)
  ctx.lineTo(66.9142, 303.517)
  ctx.lineTo(59.3289, 305.5)
  ctx.lineTo(16, 305.5)
  ctx.quadraticCurveTo(7.43959, 305.5, 0.5, 290)
  ctx.lineTo(0.5, 16)
  ctx.quadraticCurveTo(0.5, 7.43959, 16, 0.5)
  ctx.strokeStyle = '#5D5D5D'
  ctx.strokeOpacity = 0.5
  ctx.stroke()
  return canvas
}

/**
 * canvas画进度条
 */
function createHtmlCanvas(progress) {
  const canvas = document.createElement('canvas')
  canvas.width = 260
  canvas.height = 30
  const context = canvas.getContext('2d')
  context.clearRect(0, 0, canvas.width, canvas.height)
  // 首先绘制背景
  drawBg(context)
  // 开始绘制绿色线段1
  context.beginPath()
  context.lineWidth = 5 // 设置线宽
  context.strokeStyle = '#3c3c3c' // 画笔颜色
  context.moveTo(10, 10) // 起点
  context.lineTo(10 + 2 * progress, 10) // 结束点根据进度计算
  context.stroke()
  context.closePath()
  // 开始绘制绿色线段2
  context.beginPath()
  context.lineWidth = 5 // 设置线宽
  context.strokeStyle = '#78f5e3' // 画笔颜色
  context.moveTo(10, 15) // 起点
  context.lineTo(10 + 2 * progress, 15) // 结束点根据进度计算
  context.stroke()
  context.closePath()
  // 绘制白色的分割线
  context.beginPath()
  context.lineWidth = 1
  context.strokeStyle = '#fff'
  context.moveTo(10 + 2 * progress, 8)
  context.lineTo(10 + 2 * progress, 18)
  context.stroke()
  context.closePath()
  // 开始绘制变动的数字
  context.fillStyle = '#fff'
  context.font = '14px Microsoft YaHei'
  context.fillText(progress + '%', 214, 18)

  function drawBg(context) {
    context.beginPath()
    context.lineWidth = 5
    context.strokeStyle = '#3c3b3b'
    context.moveTo(10, 10)
    context.lineTo(210, 10)
    context.stroke()
    context.closePath()

    context.beginPath()
    context.lineWidth = 5
    context.strokeStyle = '#4b756f'
    context.moveTo(10, 15)
    context.lineTo(210, 15)
    context.stroke()
    context.closePath()
  }
  return canvas
}

/**
 * 绑定雷达效果
 */
const bindRendering = () => {
  /*
    流动纹理线
    color 颜色
    duration 持续时间 毫秒
  */
  function EllipsoidFadeMaterialProperty(color, duration, phase = 0) {
    this._definitionChanged = new Cesium.Event()
    this._color = undefined
    this._colorSubscription = undefined
    this.color = color
    this.duration = duration
    this._time = new Date().getTime()
    this._phase = phase // 相位偏移
  }
  Cesium.defineProperties(EllipsoidFadeMaterialProperty.prototype, {
    isConstant: {
      get: function () {
        return false
      },
    },
    definitionChanged: {
      get: function () {
        return this._definitionChanged
      },
    },
    color: Cesium.createPropertyDescriptor('color'),
  })
  EllipsoidFadeMaterialProperty.prototype.getType = function (time) {
    return 'EllipsoidFade'
  }
  EllipsoidFadeMaterialProperty.prototype.getValue = function (time, result) {
    if (!Cesium.defined(result)) {
      result = {}
    }
    result.color = Cesium.Property.getValueOrClonedDefault(
      this._color,
      time,
      Cesium.Color.WHITE,
      result.color
    )
    // result.time = ((new Date().getTime() - this._time) % this.duration) / this.duration
    let timeSinceStart = (new Date().getTime() - this._time) % this.duration
    result.time = (timeSinceStart / this.duration + this._phase) % 1 // 应用相位偏移
    return result
  }
  EllipsoidFadeMaterialProperty.prototype.equals = function (other) {
    return (
      this === other ||
      (other instanceof EllipsoidFadeMaterialProperty &&
        Cesium.Property.equals(this._color, other._color) &&
        this._phase === other._phase)
    )
  }
  Cesium.EllipsoidFadeMaterialProperty = EllipsoidFadeMaterialProperty
  Cesium.Material.EllipsoidFadeType = 'EllipsoidFade'
  Cesium.Material.EllipsoidFadeSource =
    'czm_material czm_getMaterial(czm_materialInput materialInput)\n' +
    '{\n' +
    'czm_material material = czm_getDefaultMaterial(materialInput);\n' +
    'material.diffuse = 1.5 * color.rgb;\n' +
    'vec2 st = materialInput.st;\n' +
    'float dis = distance(st, vec2(0.5, 0.5));\n' +
    'float per = fract(time);\n' +
    'if(dis > per * 0.5){\n' +
    'material.alpha = 0.0;\n' +
    'discard;\n' +
    '}else {\n' +
    'material.alpha = color.a  * dis / per / 1.0;\n' +
    '}\n' +
    'return material;\n' +
    '}'
  Cesium.Material._materialCache.addMaterial(Cesium.Material.EllipsoidFadeType, {
    fabric: {
      type: Cesium.Material.EllipsoidFadeType,
      uniforms: {
        color: new Cesium.Color(1.0, 0.0, 0.0, 1),
        time: 0,
      },
      source: Cesium.Material.EllipsoidFadeSource,
    },
    translucent: function (material) {
      return true
    },
  })
}

const timeFormat = (viewer) => {
  //cesium时钟时间格式化
  function CesiumTimeFormatter(datetime, viewModel) {
    var julianDT = new Cesium.JulianDate()
    Cesium.JulianDate.addHours(datetime, 8, julianDT)
    var gregorianDT = Cesium.JulianDate.toGregorianDate(julianDT)

    let hour = gregorianDT.hour + ''
    let minute = gregorianDT.minute + ''
    let second = gregorianDT.second + ''
    return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}:${second.padStart(
      2,
      '0'
    )}`
  }
  //cesium时钟日期格式化
  function CesiumDateFormatter(datetime, viewModel, ignoredate) {
    var julianDT = new Cesium.JulianDate()
    Cesium.JulianDate.addHours(datetime, 8, julianDT)
    var gregorianDT = Cesium.JulianDate.toGregorianDate(julianDT)

    return `${gregorianDT.year}年${gregorianDT.month}月${gregorianDT.day}日`
  }

  function twoDigits(str) {
    return String(str).length < 2 ? '0' + str : str
  }
  //cesium时间轴格式化
  function CesiumDateTimeFormatter(datetime, viewModel, ignoredate) {
    var date = new Date()
    var h = 0 - date.getTimezoneOffset()
    var dateZone = Cesium.JulianDate.addMinutes(datetime, h, new Cesium.JulianDate())
    var t = Cesium.JulianDate.toGregorianDate(dateZone),
      i = t.millisecond,
      r = ' UTC'
    if (0 < i && this._timeBarSecondsSpan < 3600) {
      for (r = Math.floor(i).toString(); r.length < 3; ) r = '0' + r
      r = '.' + r
    }
    //这里就是设置格式的地方
    return (
      t.year +
      '-' +
      t.month +
      '-' +
      t.day +
      ' ' +
      twoDigits(t.hour) +
      ':' +
      twoDigits(t.minute) +
      ':' +
      twoDigits(t.second)
    )
  }
  viewer.timeline.makeLabel = CesiumDateTimeFormatter
  viewer.animation.viewModel.dateFormatter = CesiumDateFormatter
  viewer.animation.viewModel.timeFormatter = CesiumTimeFormatter
}

/**
 * 将Cesium实体的位置坐标转换为经纬度
 * @param {Cesium.Cartesian3} cartesian - 传入实体的位置
 * @param {Cesium.Ellipsoid} [ellipsoid=Cesium.Ellipsoid.WGS84] - 使用的椭球体，默认为WGS84
 * @returns {Object} 返回一个包含经度、纬度和高度的对象
 */
export function cartesianToCartographic(position) {
  const cartographic = Cesium.Cartographic.fromCartesian(position)
  const longitude = Cesium.Math.toDegrees(cartographic.longitude)
  const latitude = Cesium.Math.toDegrees(cartographic.latitude)
  const height = cartographic.height
  // 返回经纬度对象
  return {
    longitude,
    latitude,
    height,
  }
}

/**
 * 加载geoJson
 */
export function loadGeoJson(viewer, url, options) {
  fetch(url) // 注意路径是相对于网站根目录的
    .then((response) => {
      if (!response.ok) {
        throw new Error('Network response was not ok ' + response.statusText)
      }
      return response.json()
    })
    .then((json) => {
      addToViewer(json)
    })
    .catch((error) => {
      console.error('There has been a problem with your fetch operation:', error)
    })

  function addToViewer(json) {
    viewer.dataSources
      .add(Cesium.GeoJsonDataSource.load(json, options))
      .then(function (dataSource) {
        const entities = dataSource.entities.values
        for (let i = 0; i < entities.length; i++) {
          const entity = entities[i]
          entity.polygon.extrudedHeight = 50000.0
          // 添加一个自定义属性来标识该实体不应被选中
          entity.isSelectable = false
        }
      })
  }
}

export function changeSelectionIndicator(viewer) {
  const svg =
    viewer._selectionIndicator.viewModel.selectionIndicatorElement.getElementsByTagName(
      'svg:svg'
    )[0]
  svg.innerHTML = `
      <defs>
          <radialGradient id="paint0_radial_2831_6492" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(39.7805 33.7666) rotate(90) scale(20.8702 20.802)">
              <stop offset="0.832545" stop-color="#FFFFFF" stop-opacity="0"/>
              <stop offset="0.961538" stop-color="#FFFFFF" stop-opacity="0.188235"/>
          </radialGradient>
      </defs>
      <g transform="translate(40,46)">
          <path d="M39.7805 54.6368C51.2691 54.6368 60.5824 45.2929 60.5824 33.7666C60.5824 22.2404 51.2691 12.8965 39.7805 12.8965C28.2919 12.8965 18.9785 22.2404 18.9785 33.7666C18.9785 45.2929 28.2919 54.6368 39.7805 54.6368Z" fill="url(#paint0_radial_2831_6492)" stroke="#FFFFFF" stroke-width="0.326726" />
          <path d="M39.7808 54.5503C51.2216 54.5503 60.4963 45.2453 60.4963 33.7669C60.4963 22.2885 51.2216 12.9834 39.7808 12.9834C28.34 12.9834 19.0654 22.2885 19.0654 33.7669C19.0654 45.2453 28.34 54.5503 39.7808 54.5503Z" stroke="#FFFFFF" stroke-width="0.326726" fill="#FFFFFF" fill-opacity="0"/>
          <path fill-rule="evenodd" clip-rule="evenodd" d="M38.0316 0.749746L31.8286 3.4777C30.6226 4.00806 31.2725 5.82787 32.5406 5.47155L38.5907 3.7717C39.3393 3.56134 40.1314 3.56134 40.8801 3.7717L46.9301 5.47155C48.1982 5.82787 48.8482 4.00806 47.6422 3.4777L41.4391 0.749746C40.3534 0.27222 39.1174 0.27222 38.0316 0.749746Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="0.326726" />
          <path fill-rule="evenodd" clip-rule="evenodd" d="M67.639 51.2597L62.1794 55.2771C61.1177 56.0578 59.8695 54.584 60.8115 53.6622L65.3063 49.2637C65.8621 48.7194 66.2584 48.0324 66.4507 47.2777L68.0062 41.1793C68.3326 39.901 70.2308 40.2471 70.0862 41.5584L69.3429 48.3036C69.2131 49.4844 68.5948 50.5566 67.639 51.2597Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="0.326726" />
          <path fill-rule="evenodd" clip-rule="evenodd" d="M10.6571 48.3036L9.91408 41.5584C9.7696 40.2471 11.6679 39.901 11.9939 41.1793L13.5493 47.2777C13.7418 48.0324 14.1377 48.7194 14.6939 49.2637L19.1886 53.6622C20.1307 54.584 18.8824 56.0578 17.8208 55.2771L12.3609 51.2597C11.4052 50.5566 10.7873 49.4844 10.6571 48.3036Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="0.326726" />
      </g>
  `
}

/**
 * 动态立体墙
 */

const dynamicWall = (viewer, positions) => {
  const maximumHeights = Array(positions.length).fill(80000)
  const minimumHeights = Array(positions.length).fill(0)
  const dayMaximumHeights = Array(minimumHeights.length).fill(80000)
  viewer.entities.add({
    id: globalFunction.getSnowFlakeId(),
    name: '动态墙',
    show: true,
    wall: {
      positions: Cesium.Cartesian3.fromDegreesArray(positions.flat()),
      maximumHeights: new Cesium.CallbackProperty(() => {
        for (let i = 0; i < minimumHeights.length; i++) {
          dayMaximumHeights[i] += maximumHeights[i] * 0.01
          if (dayMaximumHeights[i] > maximumHeights[i]) {
            dayMaximumHeights[i] = minimumHeights[i]
          }
        }
        return dayMaximumHeights
      }, false),
      minimumHeights,
      material: new Cesium.ImageMaterialProperty({
        color: new Cesium.Color.fromCssColorString('rgba(21,255,255,0.9)'),
        image: require('images/bigScreen/background-bottom.png'),
      }),
    },
  })
}

/**
 * 转为度分秒
 * @param {number} decimal - 传入的度分秒数值
 * @param {string} type - 传入的类型，可选值为 'latitude'（纬度）和 'longitude'（经度）
 */
export function decimalToDMS(decimal, type) {
  const isLatitude = type === 'latitude'
  const direction = decimal < 0 ? (isLatitude ? 'S' : 'W') : isLatitude ? 'N' : 'E'
  decimal = Math.abs(decimal) // 取绝对值
  const degrees = Math.floor(decimal)
  const minutesDecimal = (decimal - degrees) * 60
  const minutes = Math.floor(minutesDecimal)
  const seconds = ((minutesDecimal - minutes) * 60).toFixed(3) // 四舍五入到三位小数

  return `${degrees}°${minutes}′${seconds}″${direction}`
}

/**
 * 绘制点
 */
export function drawPoint(viewer, callback) {
  const tooltip = addTooltip('左键点击绘制点')
  viewer.scene.globe.depthTestAgainstTerrain = true

  let handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
  handler.setInputAction(function (movement) {
    let position = viewer.camera.pickEllipsoid(
      movement.position,
      viewer.scene.globe.ellipsoid
    )
    // 调用函数画点
    const point = drawBillboardByPosition(viewer, position)
    endDraw()
    callback(point)
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)

  handler.setInputAction(function (movement) {
    moveTooltip(tooltip, movement)
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

  // 结束绘制函数
  function endDraw() {
    handler.destroy()
    handler = null
    removeTooltip(tooltip)
    viewer.scene.globe.depthTestAgainstTerrain = false
  }
}

export function drawBillboardByPosition(viewer, position, id) {
  return viewer.entities.add({
    id: id || globalFunction.getSnowFlakeId(),
    name: '点',
    position: position,
    billboard: {
      image: require('images/icon/point.png'),
      scale: 1.5,
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM, // 确保以底部为锚点
      scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 1.5e7, 0.5),
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      disableDepthTestDistance: Number.POSITIVE_INFINITY, // 禁用深度测试
    },
  })
}

export const createPolygon = (viewer, options, callback) => {
  const tooltip = addTooltip('左键点击绘制多边形，右键结束绘制')
  viewer.scene.globe.depthTestAgainstTerrain = true

  options = options || {}
  let color = options.color || Cesium.Color.WHITE
  let outlineColor = options.outlineColor || color.withAlpha(1)
  let handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas)
  let activeShapePoints = []
  let polygon = undefined
  let floatingPoint = undefined
  let tempPointEntities = []

  //鼠标左击事件
  handler.setInputAction((event) => {
    let ray = viewer.camera.getPickRay(event.position)
    let earthPosition = viewer.scene.globe.pick(ray, viewer.scene)
    if (!earthPosition) return
    //鼠标开始点击多边形的第一个点
    if (activeShapePoints.length === 0) {
      floatingPoint = drawPointByPosition(viewer, earthPosition)
      tempPointEntities.push(floatingPoint)
      //将第一个左击的点添加到多边形顶点集合中
      activeShapePoints.push(earthPosition)
      //多边形的坐标采用回调的形式
      //多边形边界顶点
      let polylinePoints = new Cesium.CallbackProperty(() => {
        let vertexPoints = activeShapePoints.concat([activeShapePoints[0]])
        return vertexPoints
      }, false)
      //多边形顶点
      let dynamicPositions = new Cesium.CallbackProperty(() => {
        return new Cesium.PolygonHierarchy(activeShapePoints)
      }, false)
      //添加一个多边形
      polygon = viewer.entities.add({
        name: '多边形',
        id: globalFunction.getSnowFlakeId(),
        polyline: {
          positions: polylinePoints,
          width: 2,
          material: outlineColor,
          clampToGround: true,
        },
        polygon: {
          hierarchy: dynamicPositions,
          material: color,
          // heightReference: Cesium.HeightReference.NONE,
        },
      })
    }
    //将鼠标点击的点添加到多边形顶点集合中
    activeShapePoints.push(earthPosition)

    tempPointEntities.push(drawPointByPosition(viewer, earthPosition))
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
  //鼠标移动事件
  handler.setInputAction((movement) => {
    moveTooltip(tooltip, movement)
    //获取鼠标所在的位置
    const ray = viewer.camera.getPickRay(movement.endPosition)
    const newPosition = viewer.scene.globe.pick(ray, viewer.scene)
    if (!newPosition) return
    //已经定义了polygon
    if (Cesium.defined(polygon)) {
      floatingPoint.position.setValue(newPosition)
      //删除多边形顶点中最新的一个点
      activeShapePoints.pop()
      //将最新获取到的点添加到多边形顶点集合中
      activeShapePoints.push(newPosition)
    }
    if (activeShapePoints.length === 3) {
      // polygon.polygon.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

  handler.setInputAction(() => {
    if (activeShapePoints.length < 4) {
      return
    }
    //删除最后一个点（重复添加的点）
    activeShapePoints.pop()
    polygon.pottingPoint = activeShapePoints
    //销毁右击事件
    endDraw()
    if (typeof callback === 'function') {
      const area = calculateArea(polygon.polyline.positions.getValue(), 'polygon')
      callback(polygon, area)
    }
  }, Cesium.ScreenSpaceEventType.RIGHT_DOWN)

  function endDraw() {
    handler.destroy()
    handler = null
    removeTooltip(tooltip)
    viewer.scene.globe.depthTestAgainstTerrain = false
    tempPointEntities.forEach((entity) => {
      viewer.entities.remove(entity)
    })
  }
}

// 绘制矩形
export function drawRectangle(viewer, callback) {
  let tooltip = addTooltip('左键点击绘制矩形，右键结束绘制')
  viewer.scene.globe.depthTestAgainstTerrain = true
  let activeShapePoints = []
  let activeShape
  let floatingPoint
  let tempPointEntities = []
  let handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas)

  //绘制点
  function createPoint(worldPosition) {
    return viewer.entities.add({
      position: worldPosition,
      point: {
        color: Cesium.Color.WHITE,
        pixelSize: 5,
        show: false,
      },
    })
  }
  //绘制图形
  function drawShape(positionData) {
    //当positionData为数组时绘制最终图，如果为function则绘制动态图
    const arr =
      typeof positionData.getValue === 'function'
        ? positionData.getValue(0)
        : positionData
    return viewer.entities.add({
      id: globalFunction.getSnowFlakeId(),
      name: '矩形',
      rectangle: {
        coordinates: new Cesium.CallbackProperty(function () {
          return Cesium.Rectangle.fromCartesianArray(arr)
        }, false),
        material: new Cesium.Color(29 / 255, 60 / 255, 92 / 255, 0.6),
        // outlineColor: Cesium.Color.fromCssColorString('#2C6390'),
        // outline: true,
        // outlineWidth: 30,
        // heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        // height: 0,
      },
    })
  }
  var we = []
  var ns = []
  //鼠标左键
  handler.setInputAction(function (event) {
    // 我们在这里使用“viewer.scene.pickPosition”而不是“viewer.camera.pick椭球体”
    // 我们在地形上移动时得到了正确的点。
    var earthPosition = viewer.scene.pickPosition(event.position)
    // `如果我们的鼠标不在地球上，地球位置将是不确定的
    if (Cesium.defined(earthPosition)) {
      if (activeShapePoints.length === 0) {
        floatingPoint = createPoint(earthPosition)
        tempPointEntities.push(floatingPoint)
        activeShapePoints.push(earthPosition)
        var dynamicPositions = new Cesium.CallbackProperty(function () {
          return activeShapePoints
        }, false)
        activeShape = drawShape(dynamicPositions) //绘制动态图
      } else {
        return
      }
      activeShapePoints.push(earthPosition)
      tempPointEntities.push(createPoint(earthPosition))
      //将笛卡尔坐标转换为地理坐标
      var cartographic =
        viewer.scene.globe.ellipsoid.cartesianToCartographic(earthPosition)
      //将弧度转为度的十进制度表示
      var longitudeString = Cesium.Math.toDegrees(cartographic.longitude)
      var latitudeString = Cesium.Math.toDegrees(cartographic.latitude)
      we.push(longitudeString)
      ns.push(latitudeString)
      //获取相机高度
      var height = Math.ceil(viewer.camera.positionCartographic.height)
      console.log('(' + longitudeString + ', ' + latitudeString + ',' + height + ')弧度')
      ns.sort(function (a, b) {
        return a - b
      })
      we.sort(function (a, b) {
        return a - b
      })
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
  //鼠标移动
  handler.setInputAction(function (event) {
    moveTooltip(tooltip, event)
    if (Cesium.defined(floatingPoint)) {
      var newPosition = viewer.scene.pickPosition(event.endPosition)
      if (Cesium.defined(newPosition)) {
        floatingPoint.position.setValue(newPosition)
        activeShapePoints.pop()
        activeShapePoints.push(newPosition)
      }
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
  // 重新绘制形状，使其不是动态的，然后删除动态形状
  function terminateShape() {
    // activeShapePoints.pop() //去除最后一个动态点
    if (activeShapePoints.length) {
      // 方法1
      // const result = drawShape(activeShapePoints) //绘制最终图
      // const area = calculateArea(result.rectangle.coordinates.getValue(), 'rectangle')
      // console.log(
      //   'activeShapePoints',
      //   Cesium.Rectangle.fromCartesianArray(activeShapePoints)
      // )
      // 方法2
      const rectangle = Cesium.Rectangle.fromCartesianArray(activeShapePoints)
      const positions = rectangleToCartesian3(rectangle)
      const area = calculateArea(rectangle, 'rectangle')
      const result = drawRectangleByPosition2(viewer, positions) //绘制最终图
      callback(result, area)
    }
    viewer.entities.remove(floatingPoint) //去除动态点图形（当前鼠标点）
    viewer.entities.remove(activeShape) //去除动态图形
    floatingPoint = undefined
    activeShape = undefined
    activeShapePoints = []
  }
  handler.setInputAction(function (event) {
    terminateShape()
    removeTooltip(tooltip)
    viewer.scene.globe.depthTestAgainstTerrain = false
    tempPointEntities.forEach((entity) => {
      viewer.entities.remove(entity)
    })
    handler.destroy()
  }, Cesium.ScreenSpaceEventType.RIGHT_CLICK)
}

// 绘制点
function drawPointByPosition(viewer, position) {
  var pointGeometry = viewer.entities.add({
    name: '点',
    position: position,
    point: {
      color: Cesium.Color.SKYBLUE,
      pixelSize: 5,
      outlineColor: Cesium.Color.YELLOW,
      outlineWidth: 1,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    },
  })
  return pointGeometry
}

// 绘制圆
export function drawCircle(viewer, callback) {
  const tooltip = addTooltip('左键开始绘制，再次点击左键结束绘制')
  viewer.scene.globe.depthTestAgainstTerrain = true
  var handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
  var circle_center_entity = null // 圆心点 entity
  var temporary_circle_entity = null // 临时圆形entity
  var circle_entity = null // 结果圆形entity
  var circle_end_point = null // 结束点
  var circle_center_point = null // 圆心点

  // 鼠标点击左键
  handler.setInputAction((event) => {
    // 屏幕坐标转为世界坐标
    let cartesian = viewer.scene.globe.pick(
      viewer.camera.getPickRay(event.position),
      viewer.scene
    )
    let ellipsoid = viewer.scene.globe.ellipsoid
    let cartographic = ellipsoid.cartesianToCartographic(cartesian)
    let lon = Cesium.Math.toDegrees(cartographic.longitude) // 经度
    let lat = Cesium.Math.toDegrees(cartographic.latitude) // 纬度

    // 判断圆心是否已经绘制，如果绘制了，再次点击左键的时候，就是绘制最终结果圆形
    if (circle_center_entity) {
      // 设置最终点
      circle_end_point = {
        lon: lon,
        lat: lat,
        height: 0,
      }
      // 绘制结果多边形
      // circle_entity = draw_circle()
      circle_entity = drawCircleByPosition(
        viewer,
        Cesium.Cartesian3.fromDegrees(circle_center_point.lon, circle_center_point.lat),
        two_points_distance(circle_center_point, circle_end_point)
      )
      const area = calculateArea(
        {
          radius: circle_entity.ellipse.semiMinorAxis.getValue(),
        },
        'circle'
      )

      callback(circle_entity, area)
      // 清除事件
      handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK)
      handler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE)
      // 清除 绘制的中心点和临时圆
      viewer.entities.remove(circle_center_entity)
      viewer.entities.remove(temporary_circle_entity)
      removeTooltip(tooltip)
      viewer.scene.globe.depthTestAgainstTerrain = false
    } else {
      // 设置中心点坐标和结束点坐标
      circle_end_point = circle_center_point = {
        lon: lon,
        lat: lat,
        height: 0,
      }
      // 绘制圆心点
      create_circle_center_point([lon, lat])
      // 开始绘制动态圆形
      draw_dynamic_circle(circle_center_point)

      // 鼠标移动--实时绘制圆形
      handler.setInputAction((event) => {
        moveTooltip(tooltip, event)
        // 屏幕坐标转为世界坐标
        let cartesian = viewer.scene.globe.pick(
          viewer.camera.getPickRay(event.endPosition),
          viewer.scene
        )
        let ellipsoid = viewer.scene.globe.ellipsoid
        let cartographic = ellipsoid.cartesianToCartographic(cartesian)
        let lon = Cesium.Math.toDegrees(cartographic.longitude) // 经度
        let lat = Cesium.Math.toDegrees(cartographic.latitude) // 纬度

        if (temporary_circle_entity) {
          // 修改结束点-用于动态绘制圆形
          circle_end_point = {
            lon: lon,
            lat: lat,
            height: 0,
          }
        }
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)

  // 鼠标移动--实时绘制圆形
  handler.setInputAction((event) => {
    moveTooltip(tooltip, event)
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)

  // 创建圆心点
  function create_circle_center_point(point_arr) {
    circle_center_entity = viewer.entities.add({
      // fromDegrees（经度，纬度，高度）以度为单位的经度和纬度值返回Cartesian3位置
      position: Cesium.Cartesian3.fromDegrees(point_arr[0], point_arr[1], 100),
      point: {
        // 点的大小（像素）
        pixelSize: 5,
        // 点位颜色，fromCssColorString 可以直接使用CSS颜色
        color: Cesium.Color.fromCssColorString('#00C2C2'),
        // 是否显示
        show: true,
      },
    })
  }

  // 绘制动态圆
  function draw_dynamic_circle(point) {
    temporary_circle_entity = viewer.entities.add({
      position: Cesium.Cartesian3.fromDegrees(point.lon, point.lat),
      ellipse: {
        // 半短轴（画圆：半短轴和半长轴一致即可）
        semiMinorAxis: new Cesium.CallbackProperty(() => {
          // PolygonHierarchy 定义多边形及其孔的线性环的层次结构（空间坐标数组）
          return two_points_distance(point, circle_end_point)
        }, false),
        // 半长轴
        semiMajorAxis: new Cesium.CallbackProperty(() => {
          // PolygonHierarchy 定义多边形及其孔的线性环的层次结构（空间坐标数组）
          return two_points_distance(point, circle_end_point)
        }, false),
        // 填充色
        material: new Cesium.Color(29 / 255, 60 / 255, 92 / 255, 0.6),
      },
    })
  }

  // 根据经纬度计算两点之前的直线距离
  function two_points_distance(start_point, end_point) {
    // 经纬度转换为世界坐标
    var start_position = Cesium.Cartesian3.fromDegrees(
      start_point.lon,
      start_point.lat,
      start_point.height
    )
    var end_position = Cesium.Cartesian3.fromDegrees(
      end_point.lon,
      end_point.lat,
      end_point.height
    )
    // 返回两个坐标的距离（单位：米）
    return Cesium.Cartesian3.distance(start_position, end_position)
  }
}

// 绘制多边形
export function drawPolygonByPosition(viewer, position, id) {
  return viewer.entities.add({
    name: '多边形',
    id: id || globalFunction.getSnowFlakeId(),
    polyline: {
      positions: position,
      width: 2,
      material: Cesium.Color.fromCssColorString('#2C6390'),
      clampToGround: true,
    },
    polygon: {
      hierarchy: position.slice(0, -1),
      material: new Cesium.Color(29 / 255, 60 / 255, 92 / 255, 0.6),
      // heightReference: Cesium.HeightReference.NONE,
    },
  })
}

// 绘制矩形
export function drawRectangleByPosition(viewer, position, id) {
  return viewer.entities.add({
    id: id || globalFunction.getSnowFlakeId(),
    name: '矩形',
    rectangle: {
      coordinates: position,
      material: new Cesium.Color(29 / 255, 60 / 255, 92 / 255, 0.6),
    },
  })
}
export function drawRectangleByPosition2(viewer, position, id) {
  return viewer.entities.add({
    name: '矩形',
    id: id || globalFunction.getSnowFlakeId(),
    polyline: {
      positions: position,
      width: 2,
      material: Cesium.Color.fromCssColorString('#2C6390'),
      clampToGround: true,
    },
    polygon: {
      hierarchy: position.slice(0, -1),
      material: new Cesium.Color(29 / 255, 60 / 255, 92 / 255, 0.6),
    },
  })
}

// 绘制圆
export function drawCircleByPosition(viewer, position, radius, id) {
  return viewer.entities.add({
    id: id || globalFunction.getSnowFlakeId(),
    name: '圆',
    position: position,
    ellipse: {
      // 半短轴（画圆：半短轴和半长轴一致即可）
      semiMinorAxis: radius,
      // 半长轴
      semiMajorAxis: radius,
      // 填充色
      material: new Cesium.Color(29 / 255, 60 / 255, 92 / 255, 0.6),
    },
  })
}

/**
 * 计算面积
 */
export function calculateArea(positions, type) {
  let area = 0
  // 多边形
  if (type === 'polygon') {
    //创建一个geometry
    let geometry = Cesium.CoplanarPolygonGeometry.createGeometry(
      Cesium.CoplanarPolygonGeometry.fromPositions({
        positions: positions,
        vertexFormat: Cesium.VertexFormat.POSITION_ONLY,
      })
    )

    if (!geometry) {
      area = 0
    }

    //顶点坐标数组p;
    let flatPositions = geometry.attributes.position.values

    //确定geometry的基本体的索引，也就是组成其的三角形的索引，每三个为一组，组成一个三角形
    let indices = geometry.indices

    //计算三角形面积，最后加在一起
    for (let i = 0; i < indices.length; i += 3) {
      let p0 = Cesium.Cartesian3.unpack(
        flatPositions,
        indices[i] * 3,
        new Cesium.Cartesian3()
      )
      let p1 = Cesium.Cartesian3.unpack(
        flatPositions,
        indices[i + 1] * 3,
        new Cesium.Cartesian3()
      )
      let p2 = Cesium.Cartesian3.unpack(
        flatPositions,
        indices[i + 2] * 3,
        new Cesium.Cartesian3()
      )
      area += triangleArea(p0, p1, p2)
    }
  }
  // 矩形
  else if (type === 'rectangle') {
    // 提取矩形的边界经纬度
    const cartesian3Array = rectangleToCartesian3(positions)
    return calculateArea(cartesian3Array, 'polygon')
  }
  // 圆
  else if (type === 'circle') {
    const { radius } = positions
    area = Math.PI * radius * radius
  }
  const areaAbs = Math.abs(area)
  if (areaAbs > 1000 * 1000) {
    return (areaAbs / 1000000).toFixed(2)
  } else if (areaAbs > 1000) {
    return (areaAbs / 1000000).toFixed(4)
  } else {
    return (areaAbs / 1000000).toFixed(6)
  }
}

// 矩形东西南北转为Cartesian3
export function rectangleToCartesian3(rectangle) {
  const { east, north, south, west } = rectangle // 得到弧度
  const cartesian3Array = Cesium.Cartesian3.fromRadiansArray([
    east,
    north,
    west,
    north,
    west,
    south,
    east,
    south,
    east,
    north,
  ])
  return cartesian3Array
}

// 添加tooltip
function addTooltip(name) {
  // 如果存在tooltip 则删除
  if (document.getElementById('def_draw_tooltip')) {
    document.getElementById('def_draw_tooltip').remove()
  }
  const tooltip = document.createElement('div')
  tooltip.id = 'def_draw_tooltip'
  document.body.appendChild(tooltip)
  tooltip.innerHTML = name || '点击绘制'
  // cursor设置为crosshair;
  const target = document.querySelector('.cesium-viewer')
  target.style.cursor = 'crosshair'
  return tooltip
}

// 移动tooltip
function moveTooltip(tooltip, movement) {
  tooltip.style.left = movement.endPosition.x + 40 + 'px'
  tooltip.style.top = movement.endPosition.y + 80 + 'px'
}

// 移除tooltip
function removeTooltip(tooltip) {
  tooltip.remove()
  const target = document.querySelector('.cesium-viewer')
  target.style.cursor = 'default'
}

//计算三角形面积
function triangleArea(p0, p1, p2) {
  let v0 = Cesium.Cartesian3.subtract(p0, p1, new Cesium.Cartesian3())
  let v1 = Cesium.Cartesian3.subtract(p2, p1, new Cesium.Cartesian3())
  let cross = Cesium.Cartesian3.cross(v0, v1, v0)
  return Cesium.Cartesian3.magnitude(cross) * 0.5
}

export default {
  getCameraPositionAndOrientation,
  addBaseStationDetail,
  bindRendering,
  timeFormat,
  cartesianToCartographic,
  createHtmlCanvas,
  loadGeoJson,
  dynamicWall,
  changeSelectionIndicator,
  decimalToDMS,
  drawPoint,
  createtRect,
}
