<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <PageHeader class="task-management__constellation-container"/>

    <!-- 任务规划条件 -->
    <ConditionBar v-if="satellite" class="task-management__condition-bar"/>

    <!-- 测控圈次Table展示 -->
    <TelemetryPlanDisplay v-if="condition.taskType===1" class="task-management__display-container"/>

    <!-- 添加测控圈次 -->
    <CornerButton :icons="['/png/save.png']" :click-event-names="['showCreateDialog']"/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import PageHeader from './components/PageHeader'
import ConditionBar from './components/ConditionBar'
import CornerButton from 'components/CornerButton'
import TelemetryPlanDisplay from './components/telemetryPlan/TelemetryPlanDisplay'

export default {
  components: {
    PageHeader,
    ConditionBar,
    CornerButton,
    TelemetryPlanDisplay
  },
  data () {
    return {}
  },
  methods: {
    showCreateDialog () {
      if (this.condition.taskType === 1) {
        this.$EventBus.$emit('showTelemetryPlanDialog')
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
.task-management {
  &__constellation-container {
    width: 100%;
    height: 5%;
  }

  &__condition-bar {
    width: 100%;
    height: 8%;
  }

  &__display-container {
    width: 100%;
    height: 86.1% !important;
    margin-top: 0.2%;
    box-shadow: 0 2px 1px 0 rgba(0, 0, 0, .1);
    border: 1px solid #EBEEF5;
    background-color: #FFF;
    padding: 0.2% 0.2% 0 0.2%;
  }
}
</style>
