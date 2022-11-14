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
  const currentStationDetails = []

  const stationBackground = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    name: '基站详情',
    position: entity.position,
    billboard: {
      image: require('images/bigScreen/station-background.png'), // default: undefined
      scale: 1.2, // default: 1.0
      width: 308, // default: undefined
      height: 220, // default: undefined
      pixelOffset: new Cesium.Cartesian2(172, -118),
    },
  })

  const titleScale = 0.8 - (entity.name.length - 7) * 0.04
  const stationTitle = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    position: entity.position,
    label: {
      horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
      pixelOffset: new Cesium.Cartesian2(150, -198),
      eyeOffset: new Cesium.Cartesian3(0, 0, -8, 0),
      text: entity.name,
      showBackground: true,
      fillColor: new Cesium.Color(24 / 255, 1, 1, 1),
      backgroundColor: new Cesium.Color(9 / 255, 10 / 255, 10 / 255, 0.46),
      scale: titleScale > 0.8 ? 0.8 : titleScale,
    },
  })

  const stationContentFirstLine = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    position: entity.position,
    label: {
      horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
      pixelOffset: new Cesium.Cartesian2(240, -128),
      eyeOffset: new Cesium.Cartesian3(0, 0, -8, 0),
      showBackground: true,
      backgroundColor: new Cesium.Color(13 / 255, 135 / 255, 135 / 255, 0.475),
      text: `频段：${frequencyChannelsStr}`,
      scale: 0.36,
    },
  })

  const stationContentSecondLine = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    position: entity.position,
    label: {
      horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
      pixelOffset: new Cesium.Cartesian2(240, -104),
      eyeOffset: new Cesium.Cartesian3(0, 0, -8, 0),
      showBackground: true,
      backgroundColor: new Cesium.Color(13 / 255, 135 / 255, 135 / 255, 0.475),
      text: `功能：${functionsStr}`,
      scale: 0.36,
    },
  })

  const stationContentThirdLine = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    position: entity.position,
    label: {
      horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
      pixelOffset: new Cesium.Cartesian2(240, -80),
      eyeOffset: new Cesium.Cartesian3(0, 0, -8, 0),
      showBackground: true,
      backgroundColor: new Cesium.Color(13 / 255, 135 / 255, 135 / 255, 0.475),
      text: `仰角范围：${entityRaw.stationDetails[0].minElevation}°-${entityRaw.stationDetails[0].maxElevation}°`,
      scale: 0.36,
    },
  })

  const stationContentFourthLine = new Cesium.Entity({
    id: globalFunction.getSnowFlakeId(),
    position: entity.position,
    label: {
      horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
      pixelOffset: new Cesium.Cartesian2(240, -56),
      eyeOffset: new Cesium.Cartesian3(0, 0, -8, 0),
      showBackground: true,
      backgroundColor: new Cesium.Color(13 / 255, 135 / 255, 135 / 255, 0.475),
      text: '可用状态：正常',
      scale: 0.36,
    },
  })
  currentStationDetails.push(
    stationBackground,
    stationTitle,
    stationContentFirstLine,
    stationContentSecondLine,
    stationContentThirdLine,
    stationContentFourthLine
  )
  currentStationDetails.forEach((e) => {
    viewer.entities.add(e)
  })
  return currentStationDetails
}

export default {
  getCameraPositionAndOrientation,
  addBaseStationDetail,
}
