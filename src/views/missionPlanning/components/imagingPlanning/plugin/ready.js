import * as Cesium from 'cesium/Cesium'
const token = '436ce7e50d27eede2f2929307e6b33c0'// 天地图token
class Ready {
  constructor (box) {
    this.option = {}
    this.init(box)
    return this.option
  }

  init (box) {
    // 定位到中国上方
    Cesium.Camera.DEFAULT_VIEW_RECTANGLE = Cesium.Rectangle.fromDegrees(
      75.0, // 东
      0.0, // 南
      140.0, // 西
      60.0 // 北
    )
    const TDL_YX = new Cesium.WebMapTileServiceImageryProvider({
      url: 'http://{s}.tianditu.gov.cn/img_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=img&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk=' + token,
      layer: 'img',
      style: 'default',
      format: 'tiles',
      tileMatrixSetID: 'w',
      subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
      credit: new Cesium.Credit('天地图影像'),
      maximumLevel: 6
    })

    const TDT_SL = new Cesium.WebMapTileServiceImageryProvider({
      url: 'http://{s}.tianditu.gov.cn/vec_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=vec&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk=' + token,
      layer: 'vec',
      style: 'default',
      format: 'tiles',
      tileMatrixSetID: 'w',
      subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
      credit: new Cesium.Credit('天地图矢量'),
      maximumLevel: 8
    })
    const viewer = new Cesium.Viewer(box, {
      shouldAnimate: true,
      selectionIndicator: false,
      infoBox: false,
      geocoder: false,
      navigationHelpButton: false,
      baseLayerPicker: false,
      // 设置地图
      imageryProvider: TDL_YX,
      terrainProvider: Cesium.createWorldTerrain()
    })
    this.option = {
      TDL_YX,
      TDT_SL,
      viewer
    }
    // 添加地图
    // viewer.imageryLayers.addImageryProvider(this.TDL_YX)
    viewer.imageryLayers.addImageryProvider(TDT_SL)
    // viewer.imageryLayers.addImageryProvider(this.GD_TD)
    viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
      url: 'http://webst02.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=8',
      layer: 'tdtAnnoLayer',
      style: 'default',
      format: 'image/jpeg',
      tileMatrixSetID: 'GoogleMapsCompatible'
    }))
    // 禁止双击zoom
    viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
      Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK
    )
    // 为true开启抗锯齿
    viewer.scene.postProcessStages.fxaa.enabled = false
    // 几何图形要依附于模型必须开启depthTestAgainstTerrain
    // viewer.scene.globe.depthTestAgainstTerrain = true
    // 时间轴执行完后停止（LOOP_STOP为循环，UNBOUNDED为继续读秒）
    viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP
    viewer.scene.globe.enableLighting = true
    viewer.camera.flyHome(0)
  }
}

export default Ready
