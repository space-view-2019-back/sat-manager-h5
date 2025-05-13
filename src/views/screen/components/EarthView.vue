<template>
  <div
    class="viewer-container"
    :class="{ 'viewer-container-full': !isShowKeyInformations }"
  >
    <vc-viewer ref="vcViewer" v-bind="viewerOptions" @ready="ready">
      <!-- 闪点 -->
      <vc-shine-point
        :position="companyPosition"
        color="#6dffe9"
        :pixelSize="16"
      ></vc-shine-point>
      <!-- 单张图片 -->
      <vc-layer-imagery :brightness="1" :contrast="1.0">
        <vc-provider-imagery-tile-single
          :url="earthUrl"
        ></vc-provider-imagery-tile-single>
      </vc-layer-imagery>
      <!--加载天地图图层-->
      <!-- <vc-layer-imagery>
        <vc-provider-imagery-tianditu
          mapStyle="img_c"
          :token="tk"
        ></vc-provider-imagery-tianditu>
      </vc-layer-imagery> -->
      <!-- <vc-layer-imagery ref="layerText">
        <vc-provider-imagery-tianditu
          mapStyle="cia_c"
          :token="tk"
        ></vc-provider-imagery-tianditu>
      </vc-layer-imagery> -->
      <!-- wms地图 -->
      <!-- <vc-layer-imagery>
        <vc-provider-imagery-wms
          :url="worldUrl"
          layers="foshan:shijieditu"
          :enablePickFeatures="false"
        ></vc-provider-imagery-wms>
      </vc-layer-imagery> -->
      <!--加载czml轨道 -->
      <vc-datasource-czml
        :czml="czml"
        @click="clickCzml"
        @ready="readyCzml"
        @clickout="clickCzmlOut"
        :show="true"
        v-if="czml"
      ></vc-datasource-czml>
      <!-- 地形 -->
      <!-- <vc-provider-terrain-cesium></vc-provider-terrain-cesium> -->
    </vc-viewer>
    <!-- 动画 -->
    <Animation
      class="animation-constainer"
      :isPaused="isPaused"
      :dateTime="dateTime"
      @updateMultiplier="updateMultiplier"
      @resetTime="resetTime"
      @pauseAnimation="pauseAnimation"
    />
    <!-- 功能列表 -->
    <div class="cesium-btns">
      <el-button type="text" @click="toggleSceneMode">
        <svg v-if="sceneMode === '3D'" class="icon" aria-hidden="true">
          <use xlink:href="#icondituwangge" />
        </svg>
        <svg v-else class="icon" aria-hidden="true">
          <use xlink:href="#icontheearth2diqiu" />
        </svg>
      </el-button>
      <el-button type="text" @click="resetView">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconshuaxin" />
        </svg>
      </el-button>
      <el-button type="text" @click="handleAllSatelliteCoverage">
        <svg
          class="icon"
          :class="{
            isActive: isActiveAllSatelliteCoverage || currentClickedSatelliteId,
          }"
          aria-hidden="true"
        >
          <use xlink:href="#iconjinzita" />
        </svg>
      </el-button>
      <el-button type="text" v-if="!czmlLoading" @click="handleCzmlVisible">
        <svg class="icon" :class="{ isActive: czml }" aria-hidden="true">
          <use xlink:href="#iconweixing" />
        </svg>
      </el-button>
      <el-button v-else type="text" icon="el-icon-loading"></el-button>
    </div>
    <!-- 视椎体编辑面板 -->
    <!-- 鹰眼地图 -->
    <eye-view
      class="eye-view"
      :currentClickedCzml="currentClickedCzml"
      :multiplier="multiplier"
    />
    <!-- 编辑卫星视椎体面板 -->
    <edit-angle-panel
      class="edit-angle-panel"
      :form="form"
      :show="show"
      @input="changeForm"
      @closeEditAnglePanel="closeEditAnglePanel"
    />
    <!-- 底部蒙版 -->
    <div class="bottom-mask"></div>
    <!-- 测试 -->
  </div>
</template>

<script>
import 'vue-cesium/lib/vc-navigation.css'
import TleModel from 'api/sat-space-dynamics/CesiumModel'
import cesiumUtil from 'utils/cesiumUtil'
import StationModel from 'api/sat-basic/StationModel'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import EyeView from './EyeView.vue'
import { cloneDeep } from 'lodash'
import SatelliteCoverageSimulation from 'utils/cesiumPlugin/SatelliteCoverageSimulation'
import EditAnglePanel from './EditAnglePanel.vue'
import Animation from './Animation.vue'
import starmx from '@/assets/images/bigScreen/starmx.jpg'
import starpx from '@/assets/images/bigScreen/starpx.jpg'
import starmy from '@/assets/images/bigScreen/starmy.jpg'
import starpy from '@/assets/images/bigScreen/starpy.jpg'
import starmz from '@/assets/images/bigScreen/starmz.jpg'
import starpz from '@/assets/images/bigScreen/starpz.jpg'
import { mapState } from 'vuex'
import moment from 'moment'

import { mainland, hainan, taiwan } from '../config/bounds'

let vm
export default {
  components: { EyeView, EditAnglePanel, Animation },
  name: 'EarthView',
  props: {
    subscribeSatelliteIds: {
      type: Array,
    },
  },
  data() {
    return {
      // viewer: null,
      worldUrl: 'https://geoserver.qxsjcloud.com/geoserver/foshan/wms',
      earthUrl: require('images/background/earth.png'),
      viewerOptions: {
        animation: true,
        baseLayerPicker: false,
        infoBox: false,
        shouldAnimate: true,
        scene3DOnly: false,
        sceneModePicker: false,
        logo: false,
        homeButton: false,
        timeline: true,
      },
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      czml: null,
      czmlLoading: false,
      currentClickedCzml: [],
      currentClickedSatelliteId: '',
      currentHiddenEntityId: '',
      satellitePosition: null,
      // czmlBackup: null, //不需要响应式
      // baseStationIdEntityMap: {}, //不需要响应式
      // baseStationArr: [], //不需要响应式
      // satelliteIdCoverageSimulationMap: {}, //不需要响应式
      // cesiumObject: null, //不需要响应式
      // currentStationDetails: [],
      // baseStationEntities: [], // 基站信息
      sceneMode: '3D',
      multiplier: 1,
      isActiveAllSatelliteCoverage: false, // 默认不开启卫星覆盖
      show: false, // 卫星视椎体角度编辑面板
      form: {}, // 角度编辑表单
      isDestroy: false,
      isPaused: false,
      timer: null,
      isBillboardAnimating: false,
      dateTime: [],
      // currentEntity: null,
      // billboardFrameId:null,
      candeleteLargeSatelliteModel: false,
      companyPosition: { lng: 113.934969, lat: 22.528265, height: 55000 },
    }
  },
  mounted() {
    vm = this
    this.$EventBus.$on('stationSelectChange', this.addBaseStation)
  },
  computed: {
    ...mapState({
      isShowKeyInformations: (state) => state.monitorCenter.isShowKeyInformations,
      satelliteOptions: (state) => state.monitorCenter.satelliteOptions,
    }),
  },
  beforeDestroy() {
    this.isDestroy = true
  },
  created() {
    this.baseStationIdEntityMap = {}
    this.baseStationArr = []
    this.satelliteIdCoverageSimulationMap = {}
  },
  methods: {
    /**
     * cesium实例加载完成
     */
    ready(cesiumInstance) {
      const { viewer } = cesiumInstance
      this.viewer = viewer
      // 关闭HDR
      viewer.scene.highDynamicRange = false
      viewer.scene.globe.depthTestAgainstTerrain = false
      viewer.scene.globe.enableLighting = true
      viewer.scene.postProcessStages.fxaa.enabled = false
      // 注册鼠标左键单击事件
      this.registerLeftClick(viewer)
      // 获取初始化相机
      // this.getInitCamera()
      // 绑定雷达渲染事件
      cesiumUtil.bindRendering()
      // 日期格式化
      cesiumUtil.timeFormat(viewer)
      // 监听速率
      this.monitoring()
      // wms图层, 需要解决跨域问题
      // this.addWmsLayer(viewer)
      // 其余操作
      setTimeout(() => {
        this.othersOperation(viewer)
      }, 1000)
    },
    othersOperation(viewer) {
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
      //  加载中国地图多线
      cesiumUtil.loadGeoJson(viewer, '/chinaFill.json', {
        stroke: new Cesium.Color(174 / 255, 231 / 255, 1, 1),
        strokeWidth: 1,
        fill: new Cesium.Color(14 / 255, 28 / 255, 60 / 255, 0.5),
      })
      // 动态范围墙
      const walls = [mainland, hainan, taiwan]
      walls.forEach((item) => {
        cesiumUtil.dynamicWall(viewer, item)
      })

      // 更换_selectionIndicator样式
      cesiumUtil.changeSelectionIndicator(viewer)
    },
    /**
     * 修改position高度，向上增加height
     */
    changePositionHeight(position, height) {
      const cartographic = Cesium.Cartographic.fromCartesian(position)
      cartographic.height += height
      return Cesium.Cartesian3.fromRadians(
        cartographic.longitude,
        cartographic.latitude,
        cartographic.height
      )
    },
    /**
     * 添加glb卫星模型
     */
    addLargeSatelliteModel(pickedFeatureId) {
      if (pickedFeatureId === this.currentEntity?.id) {
        return
      }
      this.currentEntity = this.findCzmlById(pickedFeatureId)
      if (!this.currentEntity) return
      let entity = this.viewer.entities.getById('satellite_gltf')
      if (entity) {
        this.viewer.entities.remove(entity)
      }
      this.candeleteLargeSatelliteModel = false
      this.viewer.clockViewModel.shouldAnimate = false
      entity = this.viewer.entities.add({
        id: 'satellite_gltf',
        name: '卫星模型gltf',
        position: new Cesium.CallbackProperty(() => {
          const position = this.currentEntity.position.getValue(
            this.viewer.clock.currentTime
          )
          return this.changePositionHeight(position, -60)
        }, false),

        model: {
          uri: 'satellite.glb',
          scale: 1,
        },
      })
      /* 飞行方法一 */
      this.viewer.flyTo(entity).then(() => {
        this.viewer.trackedEntity = entity
        this.viewer.clockViewModel.shouldAnimate = true
        this.candeleteLargeSatelliteModel = true
      })
    },
    addWmsLayer(viewer) {
      const imageryProvider = new Cesium.WebMapServiceImageryProvider({
        url: this.worldUrl,
        layers: 'foshan:shijieditu',
        parameters: {
          transparent: true,
          format: 'image/png',
        },
      })
      viewer.imageryLayers.addImageryProvider(imageryProvider)
    },
    /**
     * 监听
     */
    async monitoring() {
      while (true) {
        if (this.isDestroy) {
          break
        }
        this.isPaused = !this.viewer.clockViewModel.shouldAnimate
        this.updateTime()
        this.monitoringCameraHeight()
        await this.$threadUtil.sleep(1000)
      }
    },
    /**
     * 监听cesium相机高度
     */
    monitoringCameraHeight() {
      // 跟踪实体，此时禁止删除实体
      if (this.candeleteLargeSatelliteModel === false) return
      const cameraPosition = this.viewer.camera.position
      const cartographicPosition = Cesium.Cartographic.fromCartesian(cameraPosition)
      const height = cartographicPosition.height
      if (height > -4000000) {
        this.removeLargeSatelliteModel()
      }
    },
    updateMultiplier(multiplier) {
      this.viewer.clockViewModel.multiplier = multiplier
      this.multiplier = multiplier
      this.updateTime()
      // 开启cesium动画
      this.viewer.clockViewModel.shouldAnimate = true
    },
    /**
     * 重置时间
     */
    resetTime() {
      this.isPaused = false
      this.viewer.clockViewModel.currentTime = Cesium.JulianDate.now()
      this.updateTime()
    },
    updateTime() {
      const currentTime = this.viewer.clock.currentTime
      const newTime = Cesium.JulianDate.addHours(currentTime, 8, new Cesium.JulianDate()) // 直接加8小时
      const updatedIsoString = Cesium.JulianDate.toIso8601(newTime)
      this.dateTime = updatedIsoString.slice(0, 19).split('T')
    },
    /**
     * 暂停动画
     */
    pauseAnimation(isPaused) {
      this.isPaused = isPaused
      this.viewer.clockViewModel.shouldAnimate = !isPaused
    },
    /**
     * 获取地面站信息
     */
    async listStationsByCondition(providerIdList) {
      this.baseStationIdEntityMap = {}
      this.baseStationArr = []
      const promise = await StationModel.listStationsByCondition(providerIdList)
      if (promise?.data?.status) {
        this.baseStationArr = promise.data.info
        this.baseStationArr.forEach((e) => {
          this.baseStationIdEntityMap[e.id] = e
        })
      }
    },
    /**
     * 加载czml
     */
    async getCzmlData(satelliteIds) {
      this.czmlLoading = true
      let result = await TleModel.getCzmlByCondition(satelliteIds)
      this.czml = this.handleCzmlColor(result.data)
      this.czmlBackup = cloneDeep(this.czml)
      this.czmlLoading = false
    },
    /**
     * 显示和隐藏视椎体
     */
    handleAllSatelliteCoverage() {
      // 此时失去焦点， 当前激活卫星id为空
      // this.currentClickedSatelliteId = ''

      if (!this.czml) {
        this.$message.warning('先加载卫星之后，再开启卫星视椎体')
        return
      }

      if (this.isActiveAllSatelliteCoverage || this.currentClickedSatelliteId) {
        this.removeSatelliteCoverage()
        this.isActiveAllSatelliteCoverage = false
        this.currentClickedSatelliteId = ''
      } else {
        this.addAllSatelliteCoverage(this.cesiumObject)
        this.isActiveAllSatelliteCoverage = true
      }
    },
    /**
     * czml显示和隐藏
     */
    async handleCzmlVisible() {
      // 此时失去焦点， 当前激活卫星id为空
      this.currentClickedSatelliteId = ''

      if (this.czml) {
        // 删除卫星视椎体
        this.removeSatelliteCoverage()
        this.isActiveAllSatelliteCoverage = false
        // 隐藏czml
        this.czml = null
        this.currentClickedCzml = null
      } else {
        if (!this.czmlBackup) {
          await this.getCzmlData()
        } else {
          this.czml = cloneDeep(this.czmlBackup)
        }
      }
    },
    /**
     * 修改czml颜色
     */
    handleCzmlColor(czml) {
      czml.forEach((e) => {
        if (e.path) {
          e.path.material.solidColor.color.rgba = [137, 198, 215, 240]
        }
        const labelOffset = e?.label?.pixelOffset
        if (labelOffset?.cartesian2) {
          labelOffset.cartesian2 = [0, -45]
          e.label.verticalOrigin = 'BOTTOM'
          e.label.horizontalOrigin = 'CENTER'
        }
      })
      return czml
    },
    /**
     * 点击czml
     */
    clickCzml(e) {
      const pickedFeatureId = e.pickedFeature.id.id
      this.addSatelliteCoverageByClicked(pickedFeatureId)
      this.currentClickedCzml = this.czml.filter((e) => {
        if (e.id === pickedFeatureId) {
          return true
        }
      })
      if (this.currentClickedCzml.length) {
        this.currentClickedCzml.unshift(this.czml[0])
      }
    },
    /**
     * 加载czml之后
     */
    readyCzml({ cesiumObject }) {
      if (!cesiumObject || cesiumObject.entities.values.length === 0) {
        return
      }
      this.cesiumObject = cesiumObject
      // 默认不开启
      //this.addAllSatelliteCoverage(cesiumObject)
    },
    /**
     * 点击czml以外区域
     */
    clickCzmlOut() {
      // this.currentClickedCzml = []
      // this.currentClickedSatelliteId = ''
      this.viewer.trackedEntity = undefined
    },
    /**
     * 加载基站entity
     */
    addBaseStation(stationList) {
      const stationIdList = []
      const baseStationEntities = stationList.map((e) => {
        stationIdList.push(e.id)
        const phaseOffset = Math.random()
        return {
          id: e.id,
          name: '基站图标',
          position: Cesium.Cartesian3.fromDegrees(e.longitude, e.latitude, 55000.0),
          billboard: {
            image: require('images/bigScreen/base-station2.png'),
            scale: 1.0,
            width: 24,
            height: 39,
            scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 1.5e7, 0.5),
          },
          ellipse: {
            height: 12,
            semiMinorAxis: 1700000.0,
            semiMajorAxis: 1700000.0,
            material: new Cesium.EllipsoidFadeMaterialProperty(
              new Cesium.Color(24 / 255, 1, 240 / 255, 0.4),
              3000,
              phaseOffset
            ),
          },
          raw: e,
        }
      })
      // 删除entities中不存在的id
      const removeIdList = []
      this.viewer.entities.values.forEach((entity) => {
        const { id } = entity.defParams || {}
        if (!stationIdList.includes(entity.id) && entity.name === '基站图标') {
          removeIdList.push(entity.id)
          if (id) {
            // 详情的基站被删除
            this.removeCurrentStationDetails(id)
          }
        }
      })
      removeIdList.forEach((id) => {
        this.viewer.entities.removeById(id)
      })

      // 删除动画
      this.cancelBillboardRotation()

      // 添加entities中不存在的id
      baseStationEntities.forEach((e) => {
        if (!this.viewer.entities.getById(e.id)) {
          let entity = this.viewer.entities.add(e)
          entity.addProperty('defParams')
          entity.defParams = {
            id: e.id,
            frequencyChannels: e.raw.frequencyChannels,
            functions: e.raw.functions,
            stationDetails: e.raw.stationDetails,
            name: e.raw.name,
            providerName: e.raw.providerName,
            altitude: e.raw.altitude,
          }
        }
      })
    },
    /**
     * 添加基站详情billboard
     */
    async addBaseStationDetail(viewer, entity) {
      this.removeCurrentStationDetails()
      this.currentStationDetails = cesiumUtil.addBaseStationDetail(viewer, entity)
      await this.addClockListener(entity)
      await this.$threadUtil.sleep(1000)
      setTimeout(() => {
        this.rotateBillboard()
      }, 1000)
    },
    /**
     * 开启监听事件, 存在结果时每2秒刷新一次，没有结果时每10秒刷新一次
     */
    async addClockListener(entity) {
      this.timer && clearInterval(this.timer)
      const info = await getReceiveTelemetry(entity.id)
      const duration = info ? 2000 : 10000
      this.timer = setInterval(async () => {
        const infoNew = await getReceiveTelemetry(entity.id)
        if (Boolean(infoNew) !== Boolean(info)) {
          clearInterval(this.timer)
          await this.addClockListener(entity)
        }
      }, duration)

      async function getReceiveTelemetry(id) {
        const promise = await TelemetryPlanModel.getReceiveTelemetry(id)
        if (promise.data.status) {
          const entitiesLength = vm.currentStationDetails.length
          if (entitiesLength > 0) {
            const stationBackground = vm.currentStationDetails[0]
            const right = vm.currentStationDetails[1]
            const mask = vm.currentStationDetails[4]
            if (promise.data.info && stationBackground.status === 'offline') {
              stationBackground.status = 'online'
              stationBackground.billboard.image = require('images/bigScreen/station-online.png')
              right.billboard.image = require('images/bigScreen/right.png')
            } else if (!promise.data.info && stationBackground.status === 'online') {
              stationBackground.status = 'offline'
              stationBackground.billboard.image = require('images/bigScreen/station-offline.png')
              right.billboard.image = require('images/bigScreen/error.png')
            }
            // 修改跟踪卫星
            vm.changeSatellite(mask, promise.data.info)
            const progress = vm.currentStationDetails[entitiesLength - 1]
            const percent = vm.getPercent(promise.data.info)
            progress.billboard.image = cesiumUtil.createHtmlCanvas(percent)
          }
          return promise.data.info
        }
        return null
      }
    },
    // 修改跟踪卫星
    changeSatellite(mask, info) {
      const oldSatelliteCnName = mask.lineTexts[5].split('：')[1]
      const findNewSatellite = info
        ? this.satelliteOptions.find((e) => e.value === info.satelliteId)
        : null
      const newSatelliteCnName = findNewSatellite?.label || '-'
      if (oldSatelliteCnName !== newSatelliteCnName) {
        mask.lineTexts[5] = `在跟卫星：${newSatelliteCnName || '-'}`
        mask.billboard.image = cesiumUtil.createtRect(mask.lineTexts)
      }
    },
    getPercent(transitDetails) {
      if (
        !transitDetails ||
        (transitDetails.betweenMinutes && transitDetails.betweenMinutes < 0)
      ) {
        return 0
      }
      if (transitDetails.actualEndTime) {
        return 100
      } else if (transitDetails.actualStartTime) {
        const actualStartTimeStamp = moment(transitDetails.actualStartTime)
        const actualTimeDiff = moment().diff(actualStartTimeStamp, 'seconds')
        const scheduledStartTimeStamp = moment(transitDetails.scheduledStartTime)
        const scheduledEndTimeStamp = moment(transitDetails.scheduledEndTime)
        const scheduleTimeDiff = scheduledEndTimeStamp.diff(
          scheduledStartTimeStamp,
          'seconds'
        )
        const percentage = Math.floor((actualTimeDiff / scheduleTimeDiff) * 100)
        if (percentage > 100) {
          return 100
        } else if (percentage > 0) {
          return percentage
        } else {
          return 0
        }
      } else {
        return 0
      }
    },
    /**
     * 控制billboard的旋转
     */
    rotateBillboard() {
      const entitiesLength = this.currentStationDetails.length
      if (entitiesLength > 0) {
        const right = this.currentStationDetails[1]
        this.startUniformRotation(right.billboard)
      } else {
        this.cancelBillboardRotation()
      }
    },
    startUniformRotation(billboard) {
      if (this.isBillboardAnimating) return
      this.isBillboardAnimating = true
      let start = null
      const rotationDuration = 500 // 旋转的持续时间，单位毫秒
      const totalInterval = 2500 // 总间隔时间，单位毫秒
      let angle = 0

      function animate(timestamp) {
        if (!start) start = timestamp
        const elapsed = timestamp - start

        if (elapsed < rotationDuration) {
          const progress = elapsed / rotationDuration
          angle = progress * 360
          vm.billboardFrameId = requestAnimationFrame(animate)
        } else {
          angle = 360
          setTimeout(() => {
            if (vm.isBillboardAnimating) {
              start = null // 重置开始时间
              vm.billboardFrameId = requestAnimationFrame(animate)
            }
          }, totalInterval - rotationDuration)
        }
        billboard.rotation = (-Math.PI / 180) * angle
      }
      this.billboardFrameId = requestAnimationFrame(animate)
    },
    /**
     * 注册鼠标左点击事件
     */
    registerLeftClick(viewer) {
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
      handler.setInputAction((movement) => {
        const pick = viewer.scene.pick(movement.position)
        if (Cesium.defined(pick) && pick.id.id) {
          const entity = pick.id
          if (entity.isSelectable === false) {
            // 如果该实体不可选中，则清空选中
            this.viewer.selectedEntity = undefined
          }
          if (entity.name === '基站图标') {
            this.addBaseStationDetail(viewer, entity)
          }
        } else {
          this.removeCurrentStationDetails()
          this.removeLargeSatelliteModel()
          viewer.trackedEntity = undefined
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
    },
    /**
     * 移除glb模型
     */
    removeLargeSatelliteModel() {
      // 跟踪实体，此时禁止删除实体
      if (this.candeleteLargeSatelliteModel === false) return
      this.viewer.entities.removeById('satellite_gltf')
      this.currentEntity = null
    },
    /**
     * 取消billboard的旋转动画
     */
    cancelBillboardRotation() {
      if (this.billboardFrameId) {
        cancelAnimationFrame(this.billboardFrameId)
        this.isBillboardAnimating = false
        this.billboardFrameId = null
      }
    },
    /**
     * 删除所有基站详情和监听进度事件
     * 移除卫星大模型
     */
    removeCurrentStationDetails(id) {
      if (id && this.currentStationDetails && this.currentStationDetails.length) {
        // id存在时，判断当前选中的基站详情是否与id相等
        const defId = this.currentStationDetails[0].defId
        if (defId === id) {
          this.removeCurrentStationDetails()
        }
      } else {
        clearInterval(this.timer)
        this.cancelBillboardRotation()
        this.currentStationDetails?.forEach((e) => {
          this.viewer.entities.remove(e)
        })
        this.currentStationDetails = []
      }
    },
    /**
     * 2D和3D切换
     */
    toggleSceneMode() {
      if (this.sceneMode === '3D') {
        this.viewer.scene.morphTo2D(0)
        this.sceneMode = '2D'
      } else {
        this.viewer.scene.morphTo3D(0)
        this.sceneMode = '3D'
      }
    },
    /**
     * 重置相机视角
     */
    resetView() {
      this.viewer.camera.flyTo({
        destination: {
          x: -5702903.510657856,
          y: 21283525.65243803,
          z: 12700157.984028917,
        },
        orientation: {
          heading: 6.283185307179586,
          pitch: -1.5707963267948966,
          roll: 0,
        },
      })
      this.viewer.trackedEntity = undefined
    },
    /**
     * 添加所有卫星椎体
     */
    addAllSatelliteCoverage(cesiumObject) {
      if (!cesiumObject) return
      this.removeSatelliteCoverage()
      this.satelliteIdCoverageSimulationMap = {}
      cesiumObject.entities.values.forEach((entity) => {
        this.satelliteIdCoverageSimulationMap[entity.id] =
          this.addSingleSatelliteCoverageByEntity(entity)
      })
    },
    /**
     * 添加单个卫星视椎体
     */
    addSingleSatelliteCoverageByEntity(entity) {
      return new SatelliteCoverageSimulation(this.viewer, {
        position: new Cesium.CallbackProperty(() => {
          return entity.position.getValue(this.viewer.clock.currentTime)
        }, false),
        angle1: 30,
        angle2: 20,
        areaType: 2,
        rotation: {
          heading: Cesium.Math.toRadians(0),
          pitch: Cesium.Math.toRadians(0),
          roll: Cesium.Math.toRadians(0),
        },
        color: {
          red: 0.4313,
          green: 0.9607,
          blue: 0,
          alpha: 0.8,
        },
      })
    },
    /**
     * 通过被点击的czml的id，寻找当前czml对象
     */
    findCzmlById(id) {
      return this.cesiumObject.entities.values.find((e) => e.id === id)
    },
    /**
     * 添加当前被点击的卫星的是视椎体
     */
    addSatelliteCoverageByClicked(pickedFeatureId) {
      if (!pickedFeatureId || !this.cesiumObject) return

      this.addLargeSatelliteModel(pickedFeatureId)

      if (this.isActiveAllSatelliteCoverage) {
        this.currentClickedSatelliteId = pickedFeatureId
      } else {
        if (this.satelliteIdCoverageSimulationMap[pickedFeatureId]) {
          // 如果视椎体已激活则移除
          // this.removeSatelliteCoverageById(pickedFeatureId)
          // this.currentClickedSatelliteId = ''
        } else {
          // 先删除之前点击的
          this.removeSatelliteCoverageById(this.currentClickedSatelliteId)
          this.currentClickedSatelliteId = ''
          this.currentClickedSatelliteId = pickedFeatureId
          // 如果未激活，则添加
          const entity = this.findCzmlById(pickedFeatureId)
          if (entity) {
            this.satelliteIdCoverageSimulationMap[entity.id] =
              this.addSingleSatelliteCoverageByEntity(entity)
          }
        }
      }
    },
    /**
     * 删除卫星视椎体
     */
    removeSatelliteCoverage() {
      if (Object.values(this.satelliteIdCoverageSimulationMap).length === 0) return
      Object.values(this.satelliteIdCoverageSimulationMap).forEach((entity) => {
        entity.remove()
      })
      this.satelliteIdCoverageSimulationMap = {}
    },
    /**
     * 删除卫星视椎体
     */
    removeSatelliteCoverageById(id) {
      if (!id) return
      const entity = this.satelliteIdCoverageSimulationMap[id]
      if (entity) {
        entity.remove()
        delete vm.satelliteIdCoverageSimulationMap[id]
      }
    },
    /**
     * 修改视椎体角度
     */
    changeForm({ type, value }) {
      const satelliteId = this.currentClickedSatelliteId
      const entity = this.satelliteIdCoverageSimulationMap[satelliteId]
      if (!satelliteId || !entity) return
      if (['heading', 'roll', 'pitch'].includes(type)) {
        entity[type] = Cesium.Math.toRadians(value)
      } else {
        entity[type] = value
      }
    },
    /**
     * 关闭视椎体面板
     */
    closeEditAnglePanel() {
      this.removeSatelliteCoverageById(this.currentClickedSatelliteId)
      this.currentClickedSatelliteId = ''
    },
  },
  watch: {
    isShowKeyInformations() {
      setTimeout(() => {
        this.$nextTick(() => {
          this.viewer?.timeline?.resize()
        })
      }, 0)
    },
    subscribeSatelliteIds: {
      deep: true,
      handler: function (val) {
        this.getCzmlData(val)
      },
    },
    // 监听被点击的卫星，控制显示可隐藏角度编辑面板
    currentClickedSatelliteId: function (satelliteId) {
      const satelliteCoverage = this.satelliteIdCoverageSimulationMap[satelliteId]
      if (satelliteId && satelliteCoverage) {
        this.show = true
        const { angle1, angle2, heading, pitch, roll } = satelliteCoverage
        this.form = {
          angle1,
          angle2,
          heading,
          pitch,
          roll,
        }
      } else {
        this.show = false
        this.form = {}
        this.currentClickedCzml = null
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.viewer-container {
  width: 100%;
  height: 100%;

  :deep(.cesium-viewer-animationContainer) {
    display: none;
  }
  .animation-constainer {
    position: absolute;
    left: 416px;
    bottom: 7px;
    width: 200px;
    height: 90px;
    overflow: hidden;
    z-index: 4;
  }
  :deep(.cesium-viewer-timelineContainer) {
    left: calc(396px + 130px + 90px) !important;
    bottom: 22px;
    width: calc(100% - 376 * 2px - 169px - 110px);
    z-index: 4;
    height: 42px;
    .cesium-timeline-main {
      height: 100%;
      border: none;
      .cesium-timeline-bar {
        height: 100%;
        background: none;
        .cesium-timeline-ticTiny {
          top: 20px !important;
          height: 6px;
        }
        .cesium-timeline-ticSub,
        .cesium-timeline-ticMain {
          top: 14px !important;
          height: 12px;
        }
        .cesium-timeline-icon16 {
          top: -1px;
          background-image: url('~@/assets/images/bigScreen/timeline.png');
          background-size: 11px 12px;
          margin-left: 3px;
          background-position: 0px 0px !important;
        }
        .cesium-timeline-ticLabel {
          top: 26px;
          // 禁止文字被选中
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
        }
      }
      .cesium-timeline-trackContainer {
        top: -16px;
        border-color: #5c5c5c;
      }
      .cesium-timeline-needle {
        top: 14px;
        height: 12px;
        width: 1px;
        background: #00c2c2;
      }
      .cesium-timeline-ruler {
        z-index: 9 !important;
      }
    }
  }

  .cesium-btns {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    top: 100px;
    right: 386px;
    width: 34px;
    padding: 5px 0px;
    background-color: rgba($color: #212837, $alpha: 0.8);
    border-radius: 17px;
    z-index: 3;
    transition: right 0.3s;
    .el-button {
      width: 24px;
      height: 24px;
      padding: 0;
      margin: 2px 0;
      cursor: pointer !important;

      :hover {
        color: #6dffe9;
      }
    }

    .icon {
      color: #fff;
      width: 23px;
      height: 23px;
      margin-right: 0px;
    }

    .isActive {
      color: #6dffe9;
    }
  }

  .eye-view {
    position: absolute;
    width: 216px;
    height: 216px;
    z-index: 4;
    bottom: 60px;
    right: 386px;
  }

  .edit-angle-panel {
    position: absolute;
    width: 220px;
    z-index: 4;
    top: 80px;
    left: 400px;
    padding: 4px;
    border-radius: 6px;
    background-color: rgba($color: #000000, $alpha: 0.4);
  }

  .bottom-mask {
    position: absolute;
    pointer-events: none;
    bottom: 0;
    right: 0;
    width: 100vw;
    height: 232px;
    background: url('~@/assets/images/bigScreen/background-bottom.png') no-repeat 0;
    background-size: 100% 100%;
    z-index: 3;
  }
  .def-cascader {
    position: fixed;
    left: 400px;
    top: 100px;
    z-index: 9999;
  }
}

.viewer-container-full {
  .animation-constainer {
    position: absolute;
    left: 20px;
    bottom: 7px;
    width: 190px;
    height: 90px;
    overflow: hidden;
    z-index: 4;
  }
  :deep(.cesium-viewer-timelineContainer) {
    left: calc(130px + 80px) !important;
    width: calc(100% - 169px - 80px);
  }
  .cesium-btns {
    right: 20px;
    transition: right 0.3s;
  }
}
</style>
