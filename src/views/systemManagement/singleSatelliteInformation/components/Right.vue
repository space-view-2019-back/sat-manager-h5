<template>
  <div>
    <div class="right-container">
      <!-- 关键参数曲线 -->
      <key-param-chart />
      <!-- 关键设备与工作模式 -->
      <key-device-and-mode />
      <!-- 数据接收统计 -->
      <data-statistic />
    </div>
    <div class="mask"></div>
  </div>
</template>

<script>
import KeyParamChart from './KeyParamChart'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import $ from 'jquery'
import KeyDeviceAndMode from './KeyDeviceAndMode.vue'
import DataStatistic from './DataStatistic.vue'

export default {
  components: { KeyParamChart, KeyDeviceAndMode, DataStatistic },
  data() {
    return {}
  },
  methods: {},
  async created() {},
  mounted() {},
  beforeDestroy() {},
}
</script>

<style lang="scss" scoped>
$green-color: #18fefe;

.right-container {
  position: absolute;
  right: 0px;
  top: 0px;
  width: 412px;
  height: calc(100vh - 97px);
  padding: 97px 18px 0;
  z-index: 8;
  background-color: rgba(0, 0, 0, 0.27);
  backdrop-filter: blur(20px);
}
.mask {
  position: absolute;
  top: 0;
  right: 0;
  width: 296px;
  height: 100vh;
  background: url('~@/assets/images/bigScreen/background-right.png') no-repeat 0;
  background-size: 100% 100%;
  z-index: 3;
}
</style>
