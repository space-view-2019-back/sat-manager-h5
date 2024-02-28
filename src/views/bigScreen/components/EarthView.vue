<template>
  <div class="viewer-container">
    <vc-viewer
      ref="vcViewer"
      v-bind="viewerOptions"
      @ready="ready"
      @LEFT_CLICK="clickViewer"
    >
      <!--加载天地图图层-->
      <vc-layer-imagery>
        <vc-provider-imagery-tianditu
          mapStyle="img_c"
          :token="tk"
        ></vc-provider-imagery-tianditu>
      </vc-layer-imagery>
      <vc-layer-imagery ref="layerText">
        <vc-provider-imagery-tianditu
          mapStyle="cia_c"
          :token="tk"
        ></vc-provider-imagery-tianditu>
      </vc-layer-imagery>
      <!--加载czml轨道 -->
      <vc-datasource-czml
        :czml="czml"
        @click="clickCzml"
        @ready="readyCzml"
        @dblclick="goSingleSatellitePage"
        @clickout="clickCzmlOut"
        :show="true"
        v-if="czml"
      ></vc-datasource-czml>
    </vc-viewer>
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
      <div class="station-btn">
        <el-button type="text" @click="sationListVisible">
          <svg
            class="icon"
            :class="{ isActive: checkSationList.length }"
            aria-hidden="true"
          >
            <use xlink:href="#iconradiostation" />
          </svg>
        </el-button>
        <!-- 复选框 -->
        <el-checkbox-group
          v-model="checkSationList"
          @change="changeProviderChecked"
          v-show="sationListModal"
        >
          <el-checkbox
            v-for="item in providerList"
            :label="item.name"
            :key="item.id"
          ></el-checkbox>
        </el-checkbox-group>
        <div class="triangle" v-show="sationListModal"></div>
      </div>
      <el-button type="text" @click="handleSatelliteCoverage">
        <svg
          class="icon"
          :class="{ isActive: isActiveAllSatelliteCoverage }"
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
    />
    <!-- 底部蒙版 -->
    <div class="bottom-mask"></div>
  </div>
</template>

<script>
import 'vue-cesium/lib/vc-navigation.css'
import TleModel from 'api/sat-space-dynamics/CesiumModel'
import cesiumUtil from 'utils/cesiumUtil'
import StationModel from 'api/sat-basic/StationModel'
import EyeView from './EyeView.vue'
import { cloneDeep } from 'lodash'
import SatelliteCoverageSimulation from 'utils/cesiumPlugin/SatelliteCoverageSimulation'
import EditAnglePanel from './EditAnglePanel.vue'

let vm
export default {
  components: { EyeView, EditAnglePanel },
  name: 'EarthView',
  props: {
    subscribeSatelliteIds: {
      type: Array,
    },
  },
  data() {
    return {
      viewer: null,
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
      satellitePosition: null,
      sationListModal: false,
      // czmlBackup: null, //不需要响应式
      // baseStationIdEntityMap: {}, //不需要响应式
      // baseStationArr: [], //不需要响应式
      // satelliteIdCoverageSimulationMap: {}, //不需要响应式
      // cesiumObject: null, //不需要响应式
      providerList: [],
      checkSationList: [],
      currentStationDetails: [],
      baseStationEntities: [], // 基站信息
      sceneMode: '3D',
      multiplier: 1,
      isActiveAllSatelliteCoverage: false, // 默认不开启卫星覆盖
      show: false, // 卫星视椎体角度编辑面板
      form: {}, // 角度编辑表单
    }
  },
  mounted() {
    vm = this
  },
  created() {
    this.getProviderList()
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
      // 注册鼠标左键单击事件
      this.registerLeftClick(viewer)
      // 获取初始化相机
      this.getInitCamera()
      // 绑定雷达渲染事件
      cesiumUtil.bindRendering()
    },
    /**
     * 获取供应商列表
     */
    async getProviderList() {
      const promise = await StationModel.getProviderList()
      if (promise?.data?.status) {
        this.providerList = promise.data.info
      }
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
     * 获取初始状态相机位置和姿态
     */
    getInitCamera() {
      this.camera = cesiumUtil.getCameraPositionAndOrientation(this.viewer)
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
    handleSatelliteCoverage() {
      // 此时失去焦点， 当前激活卫星id为空
      this.currentClickedSatelliteId = ''

      if (!this.czml) {
        this.$message.warning('先加载卫星之后，再开启卫星视椎体')
        return
      }

      if (this.isActiveAllSatelliteCoverage) {
        this.removeSatelliteCoverage()
        this.isActiveAllSatelliteCoverage = false
      } else {
        this.addSatelliteCoverage(this.cesiumObject)
        this.isActiveAllSatelliteCoverage = true
      }
    },
    /**
     * czml显示和隐藏
     */
    async handleCzmlVisible() {
      // 此时拾取焦点， 当前激活卫星id为空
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
          e.path.material.solidColor.color.rgba = [24, 254, 240, 255]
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
        return e.id === pickedFeatureId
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
      //this.addSatelliteCoverage(cesiumObject)
    },
    /**
     * 点击czml以外区域
     */
    clickCzmlOut() {
      this.currentClickedCzml = []
      this.currentClickedSatelliteId = ''
    },
    /**
     * 加载基站entity
     */
    addBaseStation() {
      this.baseStationEntities = this.baseStationArr.map((e) => {
        return {
          id: e.id,
          name: `${e.name}-${e.providerName}`,
          position: Cesium.Cartesian3.fromDegrees(e.longitude, e.latitude, 100.0),
          billboard: {
            image: require('images/bigScreen/base-station.png'),
            scale: 1.0,
            width: 12,
            height: 12,
            scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 1.5e7, 0.5),
            heightReference: Cesium.RELATIVE_TO_GROUND,
          },
          ellipse: {
            height: 12,
            semiMinorAxis: 1700000.0,
            semiMajorAxis: 1700000.0,
            material: new Cesium.EllipsoidFadeMaterialProperty(
              new Cesium.Color(24 / 255, 1, 240 / 255, 0.06),
              3000
            ),
          },
        }
      })
      this.baseStationEntities.forEach((entity) => {
        this.viewer.entities.add(entity)
      })
    },
    /**
     * 添加基站详情billboard
     */
    async addBaseStationDetail(viewer, entity, entityRaw) {
      this.removeCurrentStationDetails()
      this.currentStationDetails = cesiumUtil.addBaseStationDetail(
        viewer,
        entity,
        entityRaw
      )
    },
    /**
     * 注册鼠标左点击事件
     */
    registerLeftClick(viewer) {
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
      handler.setInputAction(function (movement) {
        const pick = viewer.scene.pick(movement.position)
        if (Cesium.defined(pick) && pick.id.id) {
          const entity = pick.id
          const stationEntityRaw = vm.baseStationIdEntityMap[pick.id.id]
          if (stationEntityRaw) {
            vm.addBaseStationDetail(viewer, entity, stationEntityRaw)
          } else {
            // console.log(entity)
          }
        } else {
          vm.removeCurrentStationDetails()
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
    },
    /**
     * 删除所有基站详情
     */
    removeCurrentStationDetails() {
      this.currentStationDetails.forEach((e) => {
        this.viewer.entities.remove(e)
      })
      this.currentStationDetails = []
    },
    /**
     * 删除所有基站详情
     */
    removeAllStation() {
      this.baseStationEntities.forEach((e) => {
        this.viewer.entities.remove(e)
      })
      this.baseStationEntities = []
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
      if (!this.camera) return
      this.viewer.camera.flyTo({
        destination: this.camera.position,
        orientation: this.camera.orientation,
      })
    },
    /**
     * 显示基站可选列表
     */
    sationListVisible() {
      this.sationListModal = !this.sationListModal
    },
    /**
     * 选择不同的供应商，显示对应基站
     */
    async changeProviderChecked(value) {
      /* 删除所有基站 */
      this.removeAllStation()
      /* 删除基站详情 */
      this.removeCurrentStationDetails()
      const providerIds = this.providerList
        .filter((e) => {
          return value.includes(e.name)
        })
        .map((e) => e.id)
      if (providerIds.length) {
        await this.listStationsByCondition(providerIds)
        this.addBaseStation()
      }
    },
    /**
     * 跳转到单星详情页面
     */
    goSingleSatellitePage(e) {
      // let currentCzml = []
      // currentCzml.push(this.czml[0])
      // this.czml.forEach((v) => {
      //   if (v.id === e.pickedFeature.id.id) {
      //     currentCzml.push(v)
      //   }
      // })
      // store.commit('monitorCenter/SET_CURRENT_CZML', currentCzml)
      // this.$storageUtil.setLocalStorage('czml', currentCzml)
      // this.$router.push('/satelliteInformation')
    },
    clickViewer() {
      if (this.sationListModal) {
        this.sationListModal = false
      }
    },
    /**
     * 添加卫星椎体
     */
    addSatelliteCoverage(cesiumObject) {
      if (!cesiumObject) return
      this.removeSatelliteCoverage()
      this.satelliteIdCoverageSimulationMap = {}
      cesiumObject.entities.values.forEach((entity) => {
        function _update() {
          return entity.position.getValue(vm.viewer.clock.currentTime)
        }

        this.satelliteIdCoverageSimulationMap[entity.id] =
          new SatelliteCoverageSimulation(this.viewer, {
            position: new Cesium.CallbackProperty(_update, false),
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
      })
    },
    /**
     * 添加当前被点击的卫星的是视椎体
     */
    addSatelliteCoverageByClicked(pickedFeatureId) {
      if (!pickedFeatureId || !this.cesiumObject) return
      if (this.isActiveAllSatelliteCoverage) {
        this.currentClickedSatelliteId = pickedFeatureId
      } else {
        if (this.satelliteIdCoverageSimulationMap[pickedFeatureId]) {
          // 如果视椎体已激活则移除
          this.removeSatelliteCoverageById(pickedFeatureId)
          this.currentClickedSatelliteId = ''
        } else {
          this.currentClickedSatelliteId = pickedFeatureId
          // 如果未激活，则添加
          for (let i = 0; i < this.cesiumObject.entities.values.length; i++) {
            const entity = this.cesiumObject.entities.values[i]
            if (entity.id === pickedFeatureId) {
              function _update() {
                return entity.position.getValue(vm.viewer.clock.currentTime)
              }

              this.satelliteIdCoverageSimulationMap[entity.id] =
                new SatelliteCoverageSimulation(vm.viewer, {
                  position: new Cesium.CallbackProperty(_update, false),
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
              break
            }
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
  },
  watch: {
    subscribeSatelliteIds: {
      deep: true,
      handler: function (val) {
        this.getCzmlData(val)
      },
    },
    'viewer.clockViewModel.multiplier': function (newValue) {
      this.multiplier = newValue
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
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.viewer-container {
  width: 100%;
  height: 100%;

  ::v-deep .cesium-viewer-toolbar {
    right: 300px;
    top: 96px;
  }

  ::v-deep .cesium-viewer-animationContainer {
    left: 448px;
    z-index: 4;
  }

  ::v-deep .cesium-timeline-main {
    left: 448px;
    width: calc(100% - 744px);
    z-index: 4;
  }

  .cesium-btns {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    top: 100px;
    right: 306px;
    width: 34px;
    padding: 5px 0px;
    background-color: rgba($color: #212837, $alpha: 0.8);
    border-radius: 17px;
    z-index: 3;

    .el-button {
      width: 24px;
      height: 24px;
      padding: 0;
      margin: 2px 0;
      cursor: pointer !important;

      :hover {
        color: #18fefe;
      }
    }

    .station-btn {
      position: relative;
      width: 24px;
      height: 24px;
      margin-bottom: 4px;

      .el-checkbox-group {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        position: absolute;
        left: -122px;
        width: 100px;
        overflow-x: auto;
        top: 0;
        border-radius: 4px;
        padding: 5px;
        background-color: rgba($color: #212837, $alpha: 0.8);

        ::v-deep .el-checkbox__inner {
          background-color: transparent;
        }

        ::v-deep .el-checkbox__label {
          color: #e5e5e5;
        }

        .is-checked {
          ::v-deep .el-checkbox__inner {
            background-color: #18fef0;
            border-color: #18fef0;

            &::after {
              border-color: #000;
            }
          }
        }

        ::v-deep .el-checkbox__input.is-checked + .el-checkbox__label {
          color: #18fef0;
        }
      }

      .triangle {
        position: absolute;
        left: -12px;
        top: 6px;
        width: 0;
        height: 0;
        border-top: 8px solid transparent;
        border-bottom: 8px solid transparent;
        border-left: 8px solid rgba($color: #212837, $alpha: 0.8);
      }
    }

    .icon {
      color: #fff;
      width: 23px;
      height: 23px;
      margin-right: 0px;
    }

    .isActive {
      color: #18fefe;
    }
  }

  .eye-view {
    position: absolute;
    width: 216px;
    height: 216px;
    z-index: 4;
    bottom: 40px;
    right: 298px;
  }

  .edit-angle-panel {
    position: absolute;
    width: 220px;
    z-index: 4;
    top: 80px;
    left: 460px;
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
}
</style>
