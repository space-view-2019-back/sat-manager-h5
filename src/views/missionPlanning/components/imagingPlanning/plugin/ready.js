import * as Cesium from 'cesium/Cesium'

const token = '436ce7e50d27eede2f2929307e6b33c0'// 天地图token
class Ready {
  constructor (box) {
    this.option = {}
    this.init(box)
    return this.option
  }

  init (box) {
    Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIzNjhhZGYyMi05NzVjLTQ4MTktYjcwMS02NDVlNDBiMTYyZDAiLCJpZCI6MjU0MzEsInNjb3BlcyI6WyJhc3IiLCJnYyJdLCJpYXQiOjE1ODU5MDM3MTV9.EwAoTZtUEnBIAg49S1wuNpB6ZQ72rmPTqIEE9Ld_ugw'
    // 定位到中国上方
    Cesium.Camera.DEFAULT_VIEW_RECTANGLE = Cesium.Rectangle.fromDegrees(
      75.0, // 东
      0.0, // 南
      140.0, // 西
      60.0 // 北
    )
    const TDL_YX = new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://{s}.tianditu.gov.cn/img_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=img&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk=' + token,
      layer: 'img',
      style: 'default',
      format: 'tiles',
      tileMatrixSetID: 'GoogleMapsCompatible', // 用于WMTS请求的TileMatrixSet的标识符
      subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
      credit: new Cesium.Credit('天地图影像'),
      minimumLevel: 0, // 最小层级
      maximumLevel: 18 // 最大层级
    })

    const TDT_SL = new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://{s}.tianditu.gov.cn/vec_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=vec&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default&format=tiles&tk=' + token,
      layer: 'vec',
      style: 'default',
      format: 'tiles',
      tileMatrixSetID: 'GoogleMapsCompatible', // 用于WMTS请求的TileMatrixSet的标识符
      subdomains: ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
      credit: new Cesium.Credit('天地图矢量'),
      minimumLevel: 0, // 最小层级
      maximumLevel: 18 // 最大层级
    })
    const viewer = new Cesium.Viewer(box, {
      shouldAnimate: true,
      selectionIndicator: false,
      infoBox: false,
      geocoder: false,
      navigationHelpButton: false,
      baseLayerPicker: false,
      // 设置地图
      imageryProvider: TDT_SL,
      terrainProvider: Cesium.createWorldTerrain()
    })

    // 自定义影像图层
    // var gaodeVM = new Cesium.ProviderViewModel({
    //   name: '天地图矢量',
    //   iconUrl: Cesium.buildModuleUrl(
    //     'Widgets/Images/ImageryProviders/openStreetMap.png'
    //   ),
    //   tooltip: '高德矢量 地图服务',
    //   creationFunction: function () {
    //     return TDT_SL
    //   }
    // })
    // let imageProviderVMs = []
    // imageProviderVMs.push(gaodeVM)
    // viewer.baseLayerPicker.viewModel.imageryProviderViewModels = imageProviderVMs
    // viewer.baseLayerPicker.viewModel.terrainProviderViewModels = []

    this.option = {
      TDL_YX,
      TDT_SL,
      viewer
    }
    viewer.imageryLayers.addImageryProvider(TDL_YX)
    // 添加地图
    // viewer.imageryLayers.addImageryProvider(this.TDL_YX)
    // viewer.imageryLayers.addImageryProvider(this.GD_TD)
    viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
      url: 'https://webst02.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=8',
      layer: 'tdtAnnoLayer',
      style: 'default',
      format: 'image/jpeg',
      tileMatrixSetID: 'GoogleMapsCompatible',
      minimumLevel: 0,
      maximumLevel: 18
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
