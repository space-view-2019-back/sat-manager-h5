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
const addBaseStationDetail = (viewer, entity, entityRaw) => {
  const frequencyChannelsStr = entityRaw.frequencyChannels.join('/')
  const functionsStr = entityRaw.functions.join('/')
  const { minElevation, maxElevation } = entityRaw.stationDetails[0]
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
      pixelOffset: new Cesium.Cartesian2(-246, -294),
    },
  })

  const stationTitle = createLabelEntity(
    basePosition,
    new Cesium.Cartesian2(-266, -338),
    entityRaw.name,
    0.3,
    'bold 48px "Microsoft YaHei", sans-serif, "Helvetica Neue", Helvetica, Arial'
  )

  const stationTitleLength = calculateStringLength(entityRaw.name)
  // 移除字符串中的括号
  const providerName = createLabelEntity(
    basePosition,
    new Cesium.Cartesian2(-266 + stationTitleLength, -337),
    entityRaw.providerName,
    0.25,
    'bold 48px "Microsoft YaHei", sans-serif, "Helvetica Neue", Helvetica, Arial',
    new Cesium.Color(196 / 255, 196 / 255, 196 / 255, 1)
  )
  const lineTexts = [
    `经纬度：${longitude.toFixed(2)} , ${latitude.toFixed(2)}`,
    `高程：${entityRaw.altitude}`,
    `频段：${frequencyChannelsStr}`,
    `功能：${functionsStr}`,
    `仰角范围：${minElevation}° - ${maxElevation}°`,
    '在跟卫星：海南星座02星',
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

  return [stationBackground, right, stationTitle, providerName, mask, progress].map(
    (entity) => Object.freeze(viewer.entities.add(entity))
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
  const canvas = document.createElement('canvas')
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
}
