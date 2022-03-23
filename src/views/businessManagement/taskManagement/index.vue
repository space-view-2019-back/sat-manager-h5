<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <page-header
      class="constellation-container"
      @onSatelliteChange="onSatelliteChange"
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
    />

    <!-- 任务规划条件 -->
    <ConditionBar
      :menu="menu"
      :permissions="permissions"
      v-if="satellite"
      class="condition-bar"
    />

    <!-- 测控圈次Table展示 -->
    <TelemetryPlanDisplay
      v-if="satellite && condition.taskType === enums.taskType.TELEMETRY_PLAN.value"
      :defaultPageHeight="defaultPageHeight"
      class="display-container"
      :menu="menu"
      :permissions="permissions"
    />

    <!-- 数传任务展示 -->
    <DataTransmissionTaskDisplay
      v-if="satellite && condition.taskType === enums.taskType.DATA_TRANSMISSION_TASK.value"
      :defaultPageHeight="defaultPageHeight"
      class="display-container"
      :menu="menu"
      :permissions="permissions"
    />

    <!-- 成像任务展示 -->
    <imaging-task-display
      v-if="satellite && condition.taskType === enums.taskType.IMAGING_TASK.value"
      :defaultPageHeight="defaultPageHeight"
      class="display-container"
      :menu="menu"
      :permissions="permissions"
    />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import enums from './enums/enums'
import PageHeader from 'components/ConstellationPageHeader'
import ConditionBar from './components/ConditionBar'
import TelemetryPlanDisplay from './components/telemetryPlan/TelemetryPlanDisplay'
import DataTransmissionTaskDisplay from './components/dataTransmissionTask/DataTransmissionTaskDisplay'
import ImagingTaskDisplay from './components/imagingTask'
import store from 'store/store'

export default {
  components: {
    PageHeader,
    ConditionBar,
    TelemetryPlanDisplay,
    DataTransmissionTaskDisplay,
    ImagingTaskDisplay
  },
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    return {
      enums: enums,
      defaultPageHeight: 225,
      path: '/'
    }
  },
  created () {
    this.path = this.$route.path
  },
  methods: {
    async onSatelliteChange (satellite) {
      store.commit('taskManagement/SET_SATELLITE', satellite)
    },

    // 获取pager-header的高度
    onPageHeaderHeightChange (height) {
      this.defaultPageHeight = height + 225
    }
  },
  computed: {
    ...mapState({
      condition: state => state.taskManagement.condition,
      satellite: state => state.taskManagement.satellite
    }),
    checkStyle () {
      return {
        '--page-header-height': this.pageHeight + 'px'
      }
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.constellation-container {
  width: 100%;
}

.condition-bar {
  width: 100%;
  height: 8vh;
  max-height: 100px;
}

.display-container {
  width: 100%;
  //height: 86.1%;
  height: calc(92vh - 100px);
  margin-top: 3px;
  border: 1px solid #ebeef5;
  background-color: #fff;
}

/deep/ .beautifyTableClass ::-webkit-scrollbar {
  height: 1px !important;
}
</style>
