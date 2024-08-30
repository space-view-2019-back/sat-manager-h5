<template>
  <div class="home-container">
    <div class="home-item">
      <el-row :gutter="5">
        <el-col :span="8">
          <div class="chart-main">
            <vc-viewer :shouldAnimate="true" @ready="ready">
              <!--加载天地图图层-->
              <vc-layer-imagery>
                <vc-provider-imagery-tianditu
                  :token="tk"
                  mapStyle="img_c"
                ></vc-provider-imagery-tianditu>
              </vc-layer-imagery>
              <vc-layer-imagery ref="layerText">
                <vc-provider-imagery-tianditu
                  :token="tk"
                  mapStyle="cia_c"
                ></vc-provider-imagery-tianditu>
              </vc-layer-imagery>
              <vc-datasource-czml
                v-if="czml"
                :czml="czml"
                @click="clicked"
                @ready="subReady"
              ></vc-datasource-czml>
            </vc-viewer>
          </div>
        </el-col>
        <el-col :span="6">
          <span class="home-col-title">订阅卫星的圈次计划</span>
          <div class="info-col-main">
            <real-time-data :satelliteIds="satelliteIds"></real-time-data>
          </div>
        </el-col>
        <el-col :span="4">
          <span class="home-col-title">订阅卫星的关键信息列表</span>
          <div class="info-col-main">
            <information></information>
          </div>
        </el-col>
        <el-col :span="6">
          <span class="home-col-title">订阅卫星的特别关注参数状态</span>
          <div class="info-col-main">
            <follow-table @getItem="getItem"></follow-table>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="home-item last-home-item">
      <span class="home-col-title">卫星过境实时遥测参数列表显示</span>
      <div class="info-col-main">
        <real-table ref="positionTable"></real-table>
      </div>
    </div>
  </div>
</template>

<script>
import 'vue-cesium/lib/vc-navigation.css'
import Information from './components/Information'
import FollowTable from './components/FollowTable'
import RealTable from './components/RealTable'
import RealTimeData from './components/RealTimeData'
import TleModel from 'api/sat-space-dynamics/CesiumModel'
import SubscribeModel from 'api/sat-basic/SubscribeModel'
import { isArray } from 'xe-utils'

export default {
  data() {
    const example1 = {
      content: '准备起飞了',
    }
    const example2 = {
      content: '起飞完毕了',
    }
    const example3 = {
      content: '降落了',
    }
    const items = [example1, example2, example3]
    return {
      items,
      czml: null,
      show: true,
      tk: '436ce7e50d27eede2f2929307e6b33c0',
      satelliteIds: [],
    }
  },
  created() {
    this.getData()
  },
  methods: {
    // 获取用户订阅的卫星
    async getData() {
      const res = await SubscribeModel.subscribableSatList()
      const {
        data: { info },
      } = res
      const arr = []
      if (!isArray(info)) return
      info.forEach((v) => {
        arr.push(v.id)
      })
      this.satelliteIds = arr
      await this.getCzmlData()
    },
    getItem(row) {
      this.$refs.positionTable?.setCurrent(row)
    },
    async getCzmlData() {
      const satelliteIds = this.satelliteIds
      let res = await TleModel.getCzmlByCondition(satelliteIds)
      const { data } = res
      this.czml = data
    },
    ready(cesiumInstance) {
      const { viewer } = cesiumInstance
      viewer.scene.globe.depthTestAgainstTerrain = true
      viewer.scene.globe.enableLighting = true
      viewer.scene.postProcessStages.fxaa.enabled = false
    },
    subReady(e) {
      console.log(e)
    },
    clicked(e) {
      console.log(e)
    },
  },
  components: {
    Information,
    FollowTable,
    RealTable,
    RealTimeData,
  },
}
</script>

<style lang="scss" rel="stylesheet/scss">
.home-container {
  .last-home-item {
    margin-top: 6px;
  }
  .cesium-viewer-bottom {
    display: none !important;
  }

  .home-item {
    height: calc(((100vh - 64px) / 2) - 2px);

    .home-col-title {
      display: block;
      height: 28px;
      line-height: 28px;
      background-color: #ffffff;
      padding: 0 5px;
      font-size: 14px;
      font-weight: bold;
    }

    .info-col-main {
      padding: 0 10px;
      background-color: #ffffff;
      height: calc(100% - 28px);
    }

    .el-row,
    .el-col {
      height: 100%;
      overflow: hidden;
      //background-color: #FFFFFF;

      .chart-main {
        height: 100%;
        position: relative;
      }

      #cesiumContainer {
        width: 100%;
        height: calc((100vh - 64px) / 2) !important;
      }
    }
  }
}
</style>
