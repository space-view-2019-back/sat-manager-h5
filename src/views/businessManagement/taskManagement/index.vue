<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <PageHeader class="constellation-container"/>

    <!-- 任务规划条件 -->
    <ConditionBar
      v-if="satellite"
      class="condition-bar"/>

    <!-- 测控圈次Table展示 -->
    <TelemetryPlanDisplay
      v-if="condition.taskType===enums.taskType.TELEMETRY_PLAN.value"
      class="display-container"/>

    <!-- 数传任务展示 -->
    <DataTransmissionTaskDisplay
      v-if="condition.taskType===enums.taskType.DATA_TRANSMISSION_TASK.value"
      class="display-container"/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import enums from './enums/enums'
import PageHeader from './components/PageHeader'
import ConditionBar from './components/ConditionBar'
import TelemetryPlanDisplay from './components/telemetryPlan/TelemetryPlanDisplay'
import DataTransmissionTaskDisplay from './components/dataTransmissionTask/DataTransmissionTaskDisplay'

export default {
  components: {
    PageHeader,
    ConditionBar,
    TelemetryPlanDisplay,
    DataTransmissionTaskDisplay
  },
  data () {
    return {
      enums: enums
    }
  },
  methods: {},
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite,
      condition: state => state.taskManagement.condition
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.constellation-container {
  width: 100%;
}

.condition-bar {
  width: 100%;
  height: 8%;
}

.display-container {
  width: 100%;
  height: 86.1%;
  margin-top: 3px;
  border: 1px solid #ebeef5;
  background-color: #FFF;
}
</style>
