<template>
  <div class="viewer-container">
    <AddressSearchBar />

    <vc-viewer ref="vcViewer" v-bind="viewerOptions" @ready="ready">
      <vc-layer-imagery :brightness="1" :contrast="1.0">
        <vc-provider-imagery-bingmaps
          url="https://dev.virtualearth.net"
          bmKey="AhzYGR4UaEPxePcDcG1g8ZpvUV4xoespdD_LydN9oh0S9XAgMfE8jEzrem1WxTxU"
        ></vc-provider-imagery-bingmaps>
      </vc-layer-imagery>
      <vc-layer-imagery>
        <vc-provider-imagery-tianditu
          mapStyle="cia_w"
          :token="tk"
        ></vc-provider-imagery-tianditu>
      </vc-layer-imagery>
      <!-- 测距 -->
      <vc-measure-distance
        font="12px sans-serif"
        :mode="1"
        :clamp-to-ground="true"
        ref="measureDistance"
        @activeEvt="activeEvt"
        :remove-last-position="false"
      ></vc-measure-distance>
      <!-- 工具条上 -->
      <FileUpload ref="fileUpload" @uploadFile="uploadFile" />
      <ToolBox :toolList="toolListTop" @toolClick="toolClick" />
      <ToolBox
        :toolList="toolListBottom"
        @toolClick="drawToolClick"
        class="tool-box-bottom"
      />
      <!-- 鼠标坐标 -->
      <div class="bottom-buttons" :class="{ 'bottom-buttons-expand': !isCollapse }">
        <el-tooltip
          effect="dark"
          content="全屏切换"
          placement="top"
          popper-class="tool-box-tooltip"
        >
          <el-button @click="fullScreen" :class="{ 'full-screen': isFullScreen }">
            <svg-icon icon="fullScreen" color="#4f4f4f" />
          </el-button>
        </el-tooltip>
        <el-tooltip
          effect="dark"
          content="初始化视角"
          placement="top"
          popper-class="tool-box-tooltip"
        >
          <el-button @click="reset">
            <svg-icon icon="north" style="color: #fff" />
          </el-button>
        </el-tooltip>
      </div>
      <!-- 鼠标坐标 -->
      <div class="position-info" :class="{ 'position-info-expand': !isCollapse }">
        <div class="position-info-item">
          <span>经度:</span>
          <span>{{ longitude }}</span>
        </div>
        <div class="position-info-item">
          <span>纬度:</span>
          <span>{{ latitude }}</span>
        </div>
      </div>
    </vc-viewer>

    <EnterCoordinatesDialog />
    <FavoriteList />
  </div>
</template>

<script>
import 'vue-cesium/lib/vc-navigation.css'
import starmx from '@/assets/images/bigScreen/starmx.jpg'
import starpx from '@/assets/images/bigScreen/starpx.jpg'
import starmy from '@/assets/images/bigScreen/starmy.jpg'
import starpy from '@/assets/images/bigScreen/starpy.jpg'
import starmz from '@/assets/images/bigScreen/starmz.jpg'
import starpz from '@/assets/images/bigScreen/starpz.jpg'

import ToolBox from './ToolBox.vue'
import AddressSearchBar from './AddressSearchBar.vue'
import EnterCoordinatesDialog from './EnterCoordinatesDialog.vue'
import FavoriteList from './FavoriteList.vue'
import FileUpload from './FileUpload.vue'

import {
  decimalToDMS,
  drawPoint,
  createPolygon,
  drawRectangle,
  drawCircle,
  drawBillboardByPosition,
  drawPolygonByPosition,
  drawRectangleByPosition2,
  resetView,
  loadGeoJsonStr,
  getPositionsCenter,
  parseKml,
} from 'utils/cesiumUtil'
import { mapState } from 'vuex'
import store from 'store/store'
import { cloneDeep } from 'lodash'
import SvgIcon from '../../../components/SvgIcon.vue'

export default {
  components: {
    ToolBox,
    AddressSearchBar,
    EnterCoordinatesDialog,
    FavoriteList,
    SvgIcon,
    FileUpload,
  },
  data() {
    return {
      bmKey: 'AhzYGR4UaEPxePcDcG1g8ZpvUV4xoespdD_LydN9oh0S9XAgMfE8jEzrem1WxTxU',
      viewerOptions: {
        animation: false,
        baseLayerPicker: false,
        infoBox: false,
        shouldAnimate: false,
        scene3DOnly: false,
        sceneModePicker: false,
        logo: false,
        homeButton: false,
        timeline: false,
        selectionIndicator: false,
      },
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      toolListTop: [
        {
          key: 'handleUpload',
          icon: 'export',
          tip: '文件上传',
        },
        {
          key: 'handleRuler',
          icon: 'ruler',
          tip: '标尺',
          active: false,
        },
        {
          key: 'handlerCollection',
          icon: 'collection',
          tip: '目标收藏',
          active: false,
        },
      ],
      toolListBottom: [
        {
          key: 'handlerInput',
          icon: 'input',
          tip: '坐标输入',
          active: false,
        },
        {
          key: 'handlerPoint',
          icon: 'point',
          tip: '绘制点',
          active: false,
        },
        {
          key: 'handlerPolygon',
          icon: 'polygon',
          tip: '绘制多边形',
          active: false,
        },
        {
          key: 'handlerRectangle',
          icon: 'rectangle',
          tip: '绘制矩形',
          active: false,
        },
        {
          key: 'handlerCircular',
          icon: 'circular',
          tip: '绘制圆',
          active: false,
        },
      ],
      longitude: '0°0′0″',
      latitude: '0°0′0″',
      lastActiveId: '', // 当前hover的目标选择id
      lastActiveIds: null, // 当前hover的目标分析id
      isDrawing: false,
      isFullScreen: false,
    }
  },
  watch: {
    isDrawing() {
      if (!this.isDrawing) {
        this.cancelActiveAllDrawTool()
      }
    },
  },
  computed: {
    ...mapState({
      isCollapse: (state) => state.imagingPlanning.isCollapse,
      currentStep: (state) => state.imagingPlanning.currentStep,
      featureList: (state) => state.imagingPlanning.featureList,
      nickname: (state) => state.user.nickname,
      roughList: (state) => state.imagingPlanning.roughList,
    }),
  },
  methods: {
    reset() {
      this.viewer.trackedEntity = undefined
      resetView(this.viewer)
    },
    uploadFile(type, data) {
      if (type === 'kml') {
        this.loadKml(data)
      } else if (type === 'shp') {
        this.loadShp(data)
      }
    },
    /**
     * 加载kml
     */
    loadKml(data) {
      parseKml(data, (entities) => {
        if (entities.length > 30) {
          this.$message.warning('kml文件内超过30个要素，请减少要素数量后重试')
          return
        }
        let count = 0
        entities.forEach((entity) => {
          if (entity.label) {
            // 点
            const position = entity.position.getValue()
            if (!position) return
            const newEntity = drawBillboardByPosition(this.viewer, position, '', {
              label: {},
            })
            this.addTargetToFeatureList(newEntity, 'point', {
              position: position,
              description: entity.name || 'kml文件解析',
            })
            count++
          } else if (entity.polygon && entity.polygon.hierarchy) {
            // 多边形
            const { positions } = entity.polygon.hierarchy.getValue()
            if (positions.length < 4) return
            const newEntity = drawPolygonByPosition(this.viewer, positions, '', {
              label: {},
            })
            this.addTargetToFeatureList(newEntity, 'polygon', {
              position: positions,
              description: entity.name || 'kml文件解析',
            })
            count++
          }
        })
        if (count > 0 && this.currentStep === 1) {
          store.commit('imagingPlanning/SET_IS_COLLAPSE', false)
          this.$EventBus.$emit('scrollBottom')
        }
        this.$message.success(`kml文件解析成功，新增${count}个要素`)
      })
    },
    /**
     * 加载shp
     */
    loadShp(data) {
      if (data && data.features.length > 30) {
        this.$message.warning('shp文件超过30个要素，请减少要素数量后重试')
        return
      }
      let count = 0
      data.features.forEach((geoJson) => {
        if (geoJson.geometry.type === 'Point') {
          const position = Cesium.Cartesian3.fromDegrees(
            geoJson.geometry.coordinates[0],
            geoJson.geometry.coordinates[1]
          )
          count++
          const entity = drawBillboardByPosition(this.viewer, position, '', {
            label: {},
          })
          this.addTargetToFeatureList(entity, 'point', {
            position: entity.position.getValue(),
            description: 'shp文件解析',
          })
        } else if (geoJson.geometry.type === 'Polygon') {
          const cartesian3Array = Cesium.Cartesian3.fromDegreesArray(
            geoJson.geometry.coordinates.flat(Infinity)
          )
          // 多边形至少4个点
          if (cartesian3Array.lenght < 4) return
          count++
          const entity = drawPolygonByPosition(this.viewer, cartesian3Array, '', {
            label: {},
          })
          this.addTargetToFeatureList(entity, 'polygon', {
            position: entity.polyline.positions.getValue(),
            description: 'shp文件解析',
          })
        }
      })
      if (count > 0 && this.currentStep === 1) {
        store.commit('imagingPlanning/SET_IS_COLLAPSE', false)
        this.$EventBus.$emit('scrollBottom')
      }
      this.$message.success(`shp文件解析成功，新增${count}个要素`)
    },
    /**
     * 上传文件
     */
    handleUpload() {
      this.$refs.fileUpload.$refs.upload.$el.querySelector('input[type="file"]').click()
    },
    /**
     * 测距方法
     */
    handleRuler(item) {
      this.$refs.measureDistance.measuring = !item.active
      if (item.active) {
        this.$refs.measureDistance.clear()
      }
    },
    /**
     * 测距事件
     */
    activeEvt(_) {
      this[_.type] = _.isActive
      this.isDrawing = _.isActive
    },
    /**
     * 取消激活所有绘制工具
     */
    cancelActiveAllDrawTool() {
      this.toolListBottom.forEach((item) => {
        item.active = false
      })
    },
    cancelActiveToolByKey(key) {
      this.toolListTop.forEach((item) => {
        if (item.key === key) {
          item.active = false
        }
      })
      this.toolListBottom.forEach((item) => {
        if (item.key === key) {
          item.active = false
        }
      })
    },
    /**
     * cesium实例加载完成
     */
    ready(cesiumInstance) {
      const { viewer } = cesiumInstance
      this.viewer = viewer
      // 关闭HDR
      viewer.scene.highDynamicRange = false
      viewer.scene.globe.enableLighting = true
      viewer.scene.globe.depthTestAgainstTerrain = true
      // 获取鼠标经纬度
      this.getLonLat(viewer)
      //加载天空盒子
      viewer.scene.skyBox = new Cesium.SkyBox({
        sources: {
          positiveX: starpx,
          negativeX: starmx,
          positiveY: starpy,
          negativeY: starmy,
          positiveZ: starpz,
          negativeZ: starmz,
        },
      })
      // 注册点击事件
      this.registerLeftClick(viewer)
      /* 恢复用户缓存中历史目标点 */
      this.recoveryCachedTarget()
    },
    registerLeftClick(viewer) {
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
      handler.setInputAction((movement) => {
        const pick = viewer.scene.pick(movement.position)
        if (Cesium.defined(pick) && pick.id.id) {
        } else {
          viewer.trackedEntity = undefined
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
    },
    /**
     * 从缓存中恢复用户历史添加目标点
     */
    recoveryCachedTarget() {
      this.featureList.forEach((target) => {
        this.addFeatureToEarth(target)
      })
    },
    /**
     * 根据feature对象，添加到地球中
     */
    addFeatureToEarth(feature) {
      if (feature.type === 'point') {
        drawBillboardByPosition(this.viewer, feature.positions, feature.key, {
          label: {
            text: feature.name,
          },
        })
      } else if (feature.type === 'rectangle') {
        drawRectangleByPosition2(this.viewer, feature.positions, feature.key, {
          label: {
            text: feature.name,
          },
        })
      } else {
        drawPolygonByPosition(this.viewer, feature.positions, feature.key, {
          label: {
            text: feature.name,
          },
        })
      }
    },
    /**
     * 从收藏列表中添加feature对象到地球中
     */
    addNewFeatureToEarth(feature) {
      const findFeature = this.featureList.find((item) => item.id === feature.id)
      if (!findFeature) {
        this.featureList.push(feature)
        this.addFeatureToEarth(feature)
        store.commit('imagingPlanning/SET_FEATURE_LIST', this.featureList)
        this.$message.success('添加成功')
      } else {
        this.$message.warning('该目标已存在')
      }
    },
    getLonLat(viewer) {
      const ellipsoid = viewer.scene.globe.ellipsoid
      viewer.screenSpaceEventHandler.setInputAction((movement) => {
        // 获取鼠标位置
        const cartesian = viewer.camera.pickEllipsoid(movement.endPosition, ellipsoid)

        if (cartesian) {
          // 将笛卡尔坐标转换为经纬度
          const cartographic = Cesium.Cartographic.fromCartesian(cartesian)
          const longitude = Cesium.Math.toDegrees(cartographic.longitude)
          const latitude = Cesium.Math.toDegrees(cartographic.latitude)
          this.latitude = decimalToDMS(latitude, 'latitude')
          this.longitude = decimalToDMS(longitude, 'longitude')
        } else {
          this.latitude = '0°0′0″'
          this.longitude = '0°0′0″'
        }
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
    },
    toolClick(item) {
      if (this[item.key]) {
        this[item.key](item)
        if (item.hasOwnProperty('active')) {
          item.active = !item.active
        }
      }
    },
    drawToolClick(item) {
      if (this.isDrawing) {
        this.$message.warning('请先完成当前绘制操作')
        return
      }
      if (this[item.key]) {
        if (item.key !== 'handlerInput') {
          this.isDrawing = true
        }
        this[item.key]()
        item.active = true
      }
    },
    // 打开坐标输入对话框
    handlerInput() {
      this.$EventBus.$emit('openEnterCoordinatesDialog')
    },
    // 打开收藏列表
    handlerCollection() {
      this.$EventBus.$emit('toggleFavoriteListDialog')
    },
    // 手动绘制点
    handlerPoint() {
      drawPoint(this.viewer, (entity) => {
        if (entity) {
          this.addTargetToFeatureList(entity, 'point')
        }
        this.isDrawing = false
      })
    },
    /**
     * 保存featureList数据到vuex
     */
    addTargetToFeatureList(entity, type, options = {}) {
      const newTarget = {
        key: entity.id,
        // id: entity.id,
        type: type,
        name: `${type}_${entity.id.slice(-6)}`,
        area: options.area,
        description: options.description || '手动绘制',
        positions: options.position || entity.position.getValue(),
        userName: this.nickname,
      }
      store.commit('imagingPlanning/SET_FEATURE_LIST', [...this.featureList, newTarget])
    },
    /**
     * 手动绘制多边形
     */
    handlerPolygon() {
      createPolygon(
        this.viewer,
        {
          color: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
          outlineColor: Cesium.Color.fromCssColorString('#47a1e9'),
        },
        (entity, area) => {
          if (entity) {
            const position = entity.polyline.positions.getValue()
            this.addEntityLabel(entity, 'polygon', position)
            this.addTargetToFeatureList(entity, 'polygon', {
              position,
              area: area,
            })
          }
          this.isDrawing = false
        }
      )
    },
    /**
     * 为entity添加label
     */
    addEntityLabel(entity, type, position) {
      entity.position = getPositionsCenter(position)
      entity.label = {
        text: `${type}_${entity.id.slice(-6)}`,
        font: '24px Helvetica',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, 6),
        scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1, 1.5e7, 0.2),
        disableDepthTestDistance: Number.POSITIVE_INFINITY, // 禁用深度测试，确保标签始终在前景显示
        heightReference: Cesium.HeightReference.NONE, // 确保标签不被地形影响
      }
    },
    /**
     * 手动绘制矩形
     */
    handlerRectangle() {
      drawRectangle(this.viewer, (entity, area) => {
        if (entity) {
          const position = entity.polyline.positions.getValue()
          this.addEntityLabel(entity, 'rectangle', position)
          this.addTargetToFeatureList(entity, 'rectangle', {
            position,
            area: area,
          })
        }
        this.isDrawing = false
      })
    },
    // 绘制圆
    handlerCircular() {
      drawCircle(this.viewer, (entity, area) => {
        if (entity) {
          const position = entity.polyline.positions.getValue()
          this.addEntityLabel(entity, 'circle', position)
          this.addTargetToFeatureList(entity, 'circle', {
            position,
            area: area,
          })
        }
        this.isDrawing = false
      })
    },
    // 定位到
    flyTo(lng, lat, height = 3000) {
      this.viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lng, lat, height),
      })
    },
    drawBillboard(lngLatArr) {
      lngLatArr.forEach((lngLat) => {
        const entity = drawBillboardByPosition(
          this.viewer,
          Cesium.Cartesian3.fromDegrees(...lngLat),
          '',
          {
            label: {},
          }
        )
        this.addTargetToFeatureList(entity, 'point', {
          position: entity.position.getValue(),
          description: '坐标点输入',
        })
      })
    },
    /**
     * 根据输入坐标点绘制多边形
     */
    drawPolygon(lngLatArr) {
      const entity = drawPolygonByPosition(
        this.viewer,
        Cesium.Cartesian3.fromDegreesArray(lngLatArr.flat()),
        '',
        {
          label: {},
        }
      )
      this.addTargetToFeatureList(entity, 'polygon', {
        position: entity.polyline.positions.getValue(),
        description: '坐标点输入',
      })
    },
    // 进入目标选择
    enterTarget(targetId) {
      if (this.lastActiveId) {
        this.leaveTarget(this.lastActiveId)
      }
      const entity = this.viewer.entities.getById(targetId)
      if (!entity) return
      const outlineColor = Cesium.Color.fromCssColorString('#00C2C2')
      const background = new Cesium.Color(252 / 255, 197 / 255, 58 / 255, 0.6)
      if (entity.name === '点') {
        entity.billboard.scale = 1.6
      } else if (entity.name === '多边形' || entity.name === '矩形') {
        entity.polyline.material = outlineColor
        entity.polygon.material = background
      } else if (entity.name === '圆') {
        entity.ellipse.material = background
        entity.ellipse.outlineColor = outlineColor
      }
      this.lastActiveId = targetId
    },
    // 离开目标选择
    leaveTarget(targetId) {
      const entity = this.viewer.entities.getById(targetId)
      if (!entity) return
      const outlineColor = Cesium.Color.fromCssColorString('#47a1e9')
      const background = new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5)
      if (entity.name === '点') {
        entity.billboard.scale = 1.2
      } else if (entity.name === '多边形' || entity.name === '矩形') {
        entity.polyline.material = outlineColor
        entity.polygon.material = background
      } else if (entity.name === '圆') {
        entity.ellipse.material = background
        entity.ellipse.outlineColor = outlineColor
      }
    },
    // 进入目标分析
    enterVisibleArea({ entityIds, entityChildIds }) {
      if (this.lastActiveIds) {
        this.leaveVisibleArea(this.lastActiveIds)
      }
      const color = Cesium.Color.fromCssColorString('#ff4c4c')
      entityIds?.forEach((id) => {
        const entity = this.viewer.entities.getById(id)
        entity && (entity.polyline.material = color)
      })
      entityChildIds?.forEach((id) => {
        const entity = this.viewer.entities.getById(id)
        entity && (entity.polyline.material = color)
      })
      this.lastActiveIds = {
        entityIds,
        entityChildIds,
      }
    },
    // 离开目标分析
    leaveVisibleArea({ entityIds, entityChildIds }) {
      const background = Cesium.Color.fromCssColorString('#34bf49')
      entityIds?.forEach((id) => {
        const entity = this.viewer.entities.getById(id)
        entity && (entity.polyline.material = background)
      })
      entityChildIds?.forEach((id) => {
        const entity = this.viewer.entities.getById(id)
        if (!entity) return
        entity.polygon.material = new Cesium.Color(255 / 255, 143 / 255, 0 / 255, 0.5)
        entity.polyline.material = Cesium.Color.fromCssColorString('#FF8F00')
      })
    },
    doubleClickTarget(targetId) {
      const entity = this.viewer.entities.getById(targetId)
      if (entity) {
        this.viewer.flyTo(entity)
      }
    },
    fullScreen() {
      this.isFullScreen = !this.isFullScreen
      // F11式全屏
      if (this.isFullScreen) {
        document.documentElement.requestFullscreen()
      } else {
        document.exitFullscreen()
      }
      // this.viewer.forceResize()
      // cesium窗口大小变化
      this.viewer.resize()
      // this.viewer.scene.requestRenderMode(true)
    },
    /**
     * 为AnalysisRoughResult页面绘制成像可见区域
     */
    paintRoughVisibleAreas(keys) {
      const roughList = cloneDeep(this.roughList)
      roughList.forEach((e) => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!keys.includes(e.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!e.visibleDetail) {
          return
        }
        const entityIds = []
        const geoJsonNameArr = [
          'visibleAreaGeoJson',
          'startAreaGeoJson',
          'endAreaGeoJson',
        ]
        geoJsonNameArr.forEach((geoJsonName) => {
          const geoJson = e.visibleDetail[geoJsonName]
          const id = this.$fun.getSnowFlakeId()
          entityIds.push(id)
          loadGeoJsonStr(this.viewer, geoJson, id, {
            polyline: {
              material: Cesium.Color.fromCssColorString('#34bf49'),
            },
            polygon: {
              fill: false,
            },
          })
        })
        /* 存储所绘制区域的id */
        e.entityIds = entityIds
      })
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    /**
     * 删除精细分析区域和可见区域
     */
    removeAllTargetAnalysis(keys) {
      this.removeRoughVisibleAreas(keys, false)
      store.commit('imagingPlanning/SET_ROUGH_LIST', [])
      this.lastActiveIds = null
    },
    /**
     * 绘制精细分析的区域
     */
    paintRoughChildVisibleAreas(keys, updateRoughList = true) {
      const roughList = cloneDeep(this.roughList)
      roughList.forEach((e) => {
        /* 若数据不需要绘制可见区域则直接返回 */
        if (!keys.includes(e.key)) {
          return
        }
        /* 若数据无可绘制区域则直接返回 */
        if (!e.visibleDetailChild) {
          return
        }
        const entityChildIds = []
        const geoJsonNameArr = [
          'visibleAreaGeoJson',
          'startAreaGeoJson',
          'endAreaGeoJson',
        ]
        geoJsonNameArr.forEach((geoJsonName) => {
          const geoJson = e.visibleDetailChild[geoJsonName]
          if (!geoJson) return
          const id = this.$fun.getSnowFlakeId()
          entityChildIds.push(id)
          /* 绘制开始可见区域、结束可见区域、全局可见区域 */
          loadGeoJsonStr(this.viewer, geoJson, id, {
            polyline: {
              material: Cesium.Color.fromCssColorString('#FF8F00'),
            },
            polygon: {
              fill: true,
              material: new Cesium.Color(255 / 255, 143 / 255, 0 / 255, 0.5),
            },
          })
        })
        /* 存储所绘制区域的id */
        e.entityChildIds = entityChildIds
      })
      if (updateRoughList) {
        store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      }
    },
    /**
     * 移除可见区域和可见区域的子区域
     */
    removeRoughVisibleAreas(keys, updateRoughList = true) {
      const roughList = cloneDeep(this.roughList)
      roughList.forEach((e) => {
        if (keys.includes(e.key)) {
          const { entityIds, entityChildIds } = e
          entityIds?.forEach((id) => {
            this.viewer.entities.removeById(id)
          })
          e.entityIds = []
          entityChildIds?.forEach((id) => {
            this.viewer.entities.removeById(id)
          })
          e.entityChildIds = []
        }
      })
      if (updateRoughList) {
        store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      }
    },
    /**
     * 删除可见区域和行数据
     */
    removeRoughVisibleAreaAndRow(row) {
      const roughList = cloneDeep(this.roughList)
      const index = roughList.findIndex((e) => e.key === row.key)
      if (index > -1) {
        const { entityIds, entityChildIds } = roughList[index]
        entityIds?.forEach((id) => {
          this.viewer.entities.removeById(id)
        })
        entityChildIds?.forEach((id) => {
          this.viewer.entities.removeById(id)
        })
        roughList.splice(index, 1)
        this.$message.success(`${row.name} 已被删除`)
        store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      }
    },
    /**
     * 修改entity.label.text
     */
    changeLabelName(id, name) {
      const entity = this.viewer.entities.getById(id)
      if (entity) {
        const label = entity.label
        if (label) {
          label.text = name
        }
      }
    },
  },
  mounted() {
    /**
     * 坐标输入绘制
     */
    this.$EventBus.$on('addCustomTarget', (featureType, lngLatArr) => {
      if (featureType === 'Point') {
        this.drawBillboard(lngLatArr)
      } else {
        this.drawPolygon(lngLatArr)
      }
    })
    // 目标选择表格hover
    this.$EventBus.$on('enterTarget', this.enterTarget)
    this.$EventBus.$on('leaveTarget', this.leaveTarget)
    // 目标选择表格双击
    this.$EventBus.$on('doubleClickTarget', this.doubleClickTarget)
    // 目标分析表格hover
    this.$EventBus.$on('enterVisibleArea', this.enterVisibleArea)
    this.$EventBus.$on('leaveVisibleArea', this.leaveVisibleArea)

    this.$EventBus.$on('removeEntityByRow', (row) => {
      const flag = this.viewer.entities.removeById(row.key)
      if (flag) {
        this.$message.success(`${row.name} 已被删除`)
        this.lastActiveId = ''
      }
    })
    this.$EventBus.$on('removeEntityById', (id) => {
      this.viewer.entities.removeById(id)
    })
    // 监听用户按下F11
    document.addEventListener('keydown', (e) => {
      if (e.keyCode === 122) {
        this.fullScreen()
      }
    })
    this.$EventBus.$on('paintRoughVisibleAreas', this.paintRoughVisibleAreas)
    this.$EventBus.$on('paintRoughChildVisibleAreas', this.paintRoughChildVisibleAreas)
    this.$EventBus.$on('removeRoughVisibleAreas', this.removeRoughVisibleAreas)
    this.$EventBus.$on('removeRoughVisibleAreaAndRow', this.removeRoughVisibleAreaAndRow)
    this.$EventBus.$on('removeAllTargetAnalysis', this.removeAllTargetAnalysis)
    this.$EventBus.$on('changeLabelName', this.changeLabelName)
    this.$EventBus.$on('addNewFeatureToEarth', this.addNewFeatureToEarth)
  },
  beforeDestroy() {
    this.$EventBus.$off('addCustomTarget')
    this.$EventBus.$off('enterTarget')
    this.$EventBus.$off('leaveTarget')
    this.$EventBus.$off('doubleClickTarget')
    this.$EventBus.$off('enterVisibleArea')
    this.$EventBus.$off('leaveVisibleArea')
    this.$EventBus.$off('removeEntityByRow')
    this.$EventBus.$off('removeEntityById')
    this.$EventBus.$off('paintRoughVisibleAreas')
    this.$EventBus.$off('paintRoughChildVisibleAreas')
    this.$EventBus.$off('removeRoughVisibleAreas')
    this.$EventBus.$off('removeRoughVisibleAreaAndRow')
    this.$EventBus.$off('removeAllTargetAnalysis')
    this.$EventBus.$off('changeLabelName')
    this.$EventBus.$off('addNewFeatureToEarth')
  },
}
</script>

<style lang="scss" scoped>
.viewer-container {
  position: relative;
  width: 100%;
  height: 100%;

  #drawtoolPanel {
    position: absolute;
    right: 40px;
    top: 100px;
  }
  :deep(.tool-box-container) {
    position: absolute;
    left: 24px;
    top: 102px;
    z-index: 1;
  }
  .tool-box-bottom {
    position: absolute;
    left: 24px;
    top: 240px !important;
    z-index: 1;
  }
  .bottom-buttons {
    display: inline-flex;
    position: absolute;
    border-radius: 8px;
    background: rgba(28, 28, 28, 0.7);
    color: #fff;
    right: 24px;
    bottom: 42px;
    z-index: 1;
    transition: bottom 0.3s;
    padding: 2px;
    .el-button {
      padding: 9px 12px;
      margin: 0;
      background: transparent;
      border: none;
    }
    .full-screen {
      background: #4f4f4f;
      .svg-icon {
        color: #fff !important;
      }
    }
    .position-info-item {
      padding: 0 12px;
    }
  }
  .bottom-buttons-expand {
    bottom: 357px;
    transition: bottom 0.3s;
  }
  .position-info {
    display: flex;
    position: absolute;
    border-radius: 4px;
    background: rgba(28, 28, 28, 0.7);
    color: #fff;
    right: 24px;
    bottom: 10px;
    z-index: 1;
    transition: bottom 0.3s;
    .position-info-item {
      padding: 0 12px;
    }
  }
  .position-info-expand {
    bottom: 325px;
    transition: bottom 0.3s;
  }
}
</style>
<style lang="scss">
#def_draw_tooltip {
  position: absolute;
  background-color: #00000080;
  color: #fff;
  pointer-events: none;
  padding: 4px 8px;
  border-radius: 4px;
}
</style>
