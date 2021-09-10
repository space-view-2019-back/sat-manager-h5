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

    <!-- 添加测控圈次/数传任务 -->
    <CornerButton
      :icons="['/png/save.png']"
      :click-event-names="['showCreateDialog']"/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import enums from './enums/enums'
import PageHeader from './components/PageHeader'
import ConditionBar from './components/ConditionBar'
import CornerButton from 'components/CornerButton'
import TelemetryPlanDisplay from './components/telemetryPlan/TelemetryPlanDisplay'
import DataTransmissionTaskDisplay from './components/dataTransmissionTask/DataTransmissionTaskDisplay'

export default {
  components: {
    PageHeader,
    ConditionBar,
    CornerButton,
    TelemetryPlanDisplay,
    DataTransmissionTaskDisplay
  },
  data () {
    return {
      enums: enums
    }
  },
  methods: {
    showCreateDialog () {
      const taskType = this.condition.taskType
      if (taskType === enums.taskType.TELEMETRY_PLAN.value) {
        this.$EventBus.$emit('showTelemetryPlanDialog')
      } else if (taskType === enums.taskType.DATA_TRANSMISSION_TASK.value) {
        this.$EventBus.$emit('showDataTransmissionTaskEditDialog')
      }
    }
  },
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
  height: 5%;
}

.condition-bar {
  width: 100%;
  height: 8%;
}

.display-container {
  width: 100%;
  height: 86.1% !important;
  margin-top: 0.2%;
  box-shadow: 0 2px 1px 0 rgba(0, 0, 0, .1);
  border: 1px solid #EBEEF5;
  background-color: #FFF;
  padding: 0.2% 0.2% 0 0.2%;
}
</style>
