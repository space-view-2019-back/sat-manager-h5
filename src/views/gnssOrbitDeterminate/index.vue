<template>
  <div id="gnss-body">
    <!-- 星座遥测包选择头 -->
    <SatellitePicker
      class="constellation-container"
      @onSatelliteChange="onSatelliteChange"
      @onPageHeaderHeightChange="onPageHeaderHeightChange">
    </SatellitePicker>

    <!-- 搜索栏 -->
    <ConditionBar class="condition-bar-container"/>

    <div class="display-container" :style="checkStyle">
      <!-- 输入信息描述 -->
      <InputInformation/>

      <!-- 算法输入的GNSS数据图表 -->
      <InputGnssDataChart/>

      <!-- 算法预测的卫星姿态 -->
      <PredictPositionChart/>
      <PredictVelocityStateChart/>
      <PredictPositionStateDifferenceChart/>
      <PredictVelocityStateDifferenceChart/>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import SatellitePicker from 'components/ConstellationPageHeader'
import InputInformation from './components/InputInformation.vue'
import ConditionBar from './components/ConditionBar.vue'
import InputGnssDataChart from './components/InputGnssDataChart.vue'
import PredictPositionChart from './components/PredictPositionStateChart.vue'
import PredictVelocityStateChart from './components/PredictVelocityStateChart.vue'
import PredictPositionStateDifferenceChart from './components/PredictPositionStateDifferenceChart.vue'
import PredictVelocityStateDifferenceChart from './components/PredictVelocityStateDifferenceChart.vue'

export default {
  components: {
    SatellitePicker,
    InputInformation,
    ConditionBar,
    InputGnssDataChart,
    PredictPositionChart,
    PredictVelocityStateChart,
    PredictPositionStateDifferenceChart,
    PredictVelocityStateDifferenceChart
  },
  data () {
    return {
      pageHeight: 0
    }
  },
  methods: {
    onSatelliteChange (satellite) {
      store.commit('gnssOrbitDeterminate/SET_SATELLITE', satellite)
    },
    onPageHeaderHeightChange (height) {
      this.pageHeight = height
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.gnssOrbitDeterminate.satellite,
      conditionBarCollapse: state => state.gnssOrbitDeterminate.collapse.conditionBar
    }),
    checkStyle () {
      return {
        '--page-header-height': this.pageHeight + 'px'
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
#gnss-body {
  width: 100%;
  height: 100%;
}

.condition-bar-container {
  width: 100%;
  height: 72px;
}

.display-container {
  width: 100%;
  height: calc(100vh - (180px + var(--page-header-height))) !important;
  overflow-y: scroll;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-grow: unset;
}
</style>
