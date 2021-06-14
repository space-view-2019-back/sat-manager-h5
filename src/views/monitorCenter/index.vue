<template>
  <div id="monitor-center">
    <div class="background-svg">
      <svg id="left-line" width="5px" height="100px"></svg>
    </div>
    <div id="logo">
      <el-image
        style="width: 90px; height: 72px"
        :src="logoUrl"
        fit="scale-down"></el-image>
    </div>
    <div id="main-title" :style="{ background: 'url(' + titleBackground + ')', backgroundRepeat: 'no-repeat', backgroundSize: 'contain'
 }">卫星运管监视大屏
    </div>
        <div id="earth-view">
          <EarthView v-bind:subscribeSatelliteIds="subscribeSatelliteIds"></EarthView>
        </div>
        <div class="col-container">
          <div class="left-col">
            <MissionPlanCard v-bind:subscribeSatelliteIds="subscribeSatelliteIds"></MissionPlanCard>
            <ImportantMsgCard></ImportantMsgCard>
            <DataInfoSummary></DataInfoSummary>
          </div>
          <div class="right-col">
            <ConstellationState></ConstellationState>
            <SatelliteState></SatelliteState>
          </div>
        </div>
  </div>
</template>

<script>
import Snap from 'snapsvg-cjs'

import EarthView from './components/EarthView'
import MissionPlanCard from './components/MissionPlanCard'
import ImportantMsgCard from './components/ImportantMsgCard'
import DataInfoSummary from './components/DataInfoSummary'
import ConstellationState from './components/ConstellationState'
import SatelliteState from './components/SatelliteState'
import SubscribeModel from '../../api/sat-user/SubscribeModel'

export default {
  components: {
    EarthView,
    MissionPlanCard,
    ImportantMsgCard,
    DataInfoSummary,
    ConstellationState,
    SatelliteState
  },
  data () {
    return {
      card: {
        title: 'test',
        desc: 'desc'
      },
      logoUrl: require('../../assets/images/logo/qxsj-white-logo.png'),
      titleBackground: require('../../assets/images/background/title_border.png'),
      subscribeSatelliteIds: [],
      subscribeInfoList: []
    }
  },
  async mounted () {
    await this.getUserSubscribeList()
    // await this.initBackgroundLine()
  },
  methods: {
    async getUserSubscribeList () {
      let subscribeInfoList = []
      let subscribeSatelliteIds = []
      let queryType = 2
      let promise = await SubscribeModel.querySubscribeInfo(queryType)
      let res = promise.data.info
      for (let i in res) {
        subscribeInfoList = res[i]
      }
      subscribeInfoList.forEach(function (item) {
        subscribeSatelliteIds.push(item.id)
      })
      this.subscribeInfoList = subscribeInfoList
      this.subscribeSatelliteIds = subscribeSatelliteIds
    },
    async initBackgroundLine () {
      let s = Snap('#left-line')
      let line = s.path({ d: 'M0,0 V100' })
      line.attr({
        fill: 'none',
        stroke: '#eee',
        strokeWidth: 5
      })
      s.add(line)
    }
  }
}
</script>

<style scoped>
#logo {
  position: absolute;
  z-index: 1000;
  width: 90px;
  left: 20px;
}

.background-svg {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1100;
}

#earth-view, #monitor-center {
  height: 100%;
  width: 100%;
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
  background: black;
}

#main-title {
  position: relative;
  padding-bottom: 20px;
  display: block;
  top: 5px;
  width: 600px;
  margin: 0 auto;
  line-height: 38px;
  font-size: 28px;
  font-weight: bold;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  z-index: 1000;
}

.col-container {
  color: white;
}

.left-col, .right-col {
  position: absolute;
  height: 90%;
  padding: 0 20px;
  top: 0;
  z-index: 2;
}

.left-col {
  left: 0;
}

.right-col {
  right: 0;
}
</style>
