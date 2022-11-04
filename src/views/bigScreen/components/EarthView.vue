<template>
  <div class="viewer-container">
    <vc-viewer ref="vcViewer" v-bind="viewerOptions" @ready="ready">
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
      <!-- <vc-layer-imagery>
        <vc-provider-imagery-baidumap :rectangle="rectangle" mapStyle="dark" />
      </vc-layer-imagery> -->
      <!--加载czml轨道 -->
      <vc-datasource-czml
        :czml="czml"
        @click="clickCzml"
        :show="true"
        v-if="czml"
      ></vc-datasource-czml>
    </vc-viewer>
    <div class="mask"></div>
    <div class="img-canvas" ref="imgCanvas" crossorigin="anonymous"></div>
  </div>
</template>

<script>
import 'vue-cesium/lib/vc-navigation.css'
import TleModel from 'api/sat-basic/TleModel'

let vm
export default {
  name: 'EarthView',
  props: {
    subscribeSatelliteIds: {
      type: Array,
    },
  },
  data() {
    return {
      viewerOptions: {
        animation: true,
        baseLayerPicker: false,
        infoBox: true,
        shouldAnimate: true,
        scene3DOnly: true,
        logo: false,
        homeButton: false,
        timeline: true,
        infoBox: false,
      },
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      czml: null,
      rectangle: {
        west: -180,
        south: -50,
        east: 180,
        north: 50,
      },
      BaseStationIdEntityMap: null,
      currentStationDetails: [],
    }
  },
  mounted() {
    vm = this
  },
  methods: {
    ready(cesiumInstance) {
      const { Cesium, viewer } = cesiumInstance
      viewer.scene.globe.depthTestAgainstTerrain = false
      viewer.scene.globe.enableLighting = true
      this.registerLeftClick(viewer)
      this.addBaseStation(viewer)
    },
    async getCzmlData(satelliteIds) {
      let result = await TleModel.getCzmlByCondition(satelliteIds)
      this.czml = result.data
    },
    clickCzml(e) {
      console.log(e.pickedFeature.id.id)
      console.log(e.surfacePosition)
    },
    /* 加载基站entity */
    addBaseStation(viewer) {
      this.BaseStationIdEntityMap = {}
      const entities = Array.from({ length: 10 }).map((_, index) => {
        const id = this.$fun.getSnowFlakeId()
        const entity = {
          id,
          name: '卫星' + (index + 1),
          position: Cesium.Cartesian3.fromDegrees(
            100 + Math.random() * 20,
            20 + Math.random() * 20
          ),
          billboard: {
            image: require('images/bigScreen/base-station.png'), // default: undefined
            show: true, // default
            scale: 1.0, // default: 1.0
            width: 24, // default: undefined
            height: 24, // default: undefined
            scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 1.5e7, 0.5),
            heightReference: Cesium.RELATIVE_TO_GROUND,
          },
        }
        this.BaseStationIdEntityMap[id] = entity
        return new Cesium.Entity(entity)
      })
      entities.forEach((entity) => {
        viewer.entities.add(entity)
      })
    },
    /**
     * 添加基站详情billboard
     */
    async addBaseStationDetail(viewer, cartesian3) {
      this.removeCurrentStationDetails(viewer)
      const stationBackground = new Cesium.Entity({
        id: this.$fun.getSnowFlakeId(),
        name: '基站详情',
        position: cartesian3,
        billboard: {
          image: require('images/bigScreen/station-background.png'), // default: undefined
          scale: 1.0, // default: 1.0
          width: 308, // default: undefined
          height: 220, // default: undefined
          pixelOffset: new Cesium.Cartesian2(143, -99),
        },
      })
      const stationTitle = new Cesium.Entity({
        id: this.$fun.getSnowFlakeId(),
        name: '基站详情',
        position: cartesian3,
        label: {
          pixelOffset: new Cesium.Cartesian2(200, -165, -10),
          // eyeOffset: new Cesium.Cartesian3(0, 0, -100000),
          text: '精河站-驭星',
          showBackground: true,
          fillColor: new Cesium.Color(24 / 255, 1, 1, 1),
          backgroundColor: new Cesium.Color(9 / 255, 10 / 255, 10 / 255, 0.46),
          scale: 0.8, // default: 1.0
        },
      })
      const stationContent1 = new Cesium.Entity({
        id: this.$fun.getSnowFlakeId(),
        name: '基站详情',
        position: cartesian3,
        label: {
          pixelOffset: new Cesium.Cartesian2(228, -108, -10),
          // eyeOffset: new Cesium.Cartesian3(0, 0, -100000),
          text: '第一行内容',
          showBackground: true,
          fillColor: new Cesium.Color(1, 1, 1, 1),
          // outlineColor: Cesium.Color.BLACK,
          backgroundColor: new Cesium.Color(24 / 255, 254 / 255, 254 / 255, 0.25),
          scale: 0.35, // default: 1.0
          // style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        },
      })
      this.currentStationDetails.push(stationTitle, stationBackground, stationContent1)
      this.currentStationDetails.forEach((e) => {
        viewer.entities.add(e)
      })
    },
    /**
     * 注册鼠标左点击事件
     */
    registerLeftClick(viewer) {
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
      handler.setInputAction(function (movement) {
        const pick = viewer.scene.pick(movement.position)
        if (Cesium.defined(pick) && pick.id.id) {
          const cartesian3 = pick.id.position._value
          vm.addBaseStationDetail(viewer, cartesian3)
        } else {
          vm.removeCurrentStationDetails(viewer)
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
    },
    /**
     * 删除所有基站详情
     */
    removeCurrentStationDetails(viewer) {
      this.currentStationDetails.forEach((e) => {
        viewer.entities.remove(e)
      })
      this.currentStationDetails = []
    },
  },
  watch: {
    subscribeSatelliteIds: {
      deep: true,
      handler: function (val) {
        this.getCzmlData(val)
      },
    },
  },
}
</script>

<style lang="scss" scoped>
.viewer-container {
  width: 100%;
  height: 100%;
  /deep/.cesium-viewer-animationContainer {
    left: 448px;
    z-index: 4;
  }
  /deep/.cesium-timeline-main {
    left: 448px;
    width: calc(100% - 744px);
    z-index: 4;
  }
  .mask {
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
