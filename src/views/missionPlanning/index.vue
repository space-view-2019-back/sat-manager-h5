<template>
  <div class="mission-planning__main-container">
    <!-- 星座遥测包选择头 -->
    <page-header
      class="constellation-container"
      @onSatelliteChange="onSatelliteChange"
      @onPageHeaderHeightChange="onPageHeaderHeightChange">
      <template v-if="conditionBarCollapse" v-slot:others>
        <ConditionBar class="condition-bar"/>
      </template>
    </page-header>

    <!-- 任务规划条件 -->
    <ConditionBar
      v-if="!conditionBarCollapse"
      class="condition-bar"
    />

    <!-- 成像规划 -->
    <template v-if="taskType === '成像'">
      <imaging-planning
        :default-page-height="defaultPageHeight"
      />
    </template>

    <!-- 任务规划区 -->
    <template v-if="taskType !== '成像'">
      <div v-if="satellite" class="planning-container">
        <div class="left">
          <TargetSelect class="target-select"/>
          <MissionDisplay class="mission-display"/>
        </div>

        <ResultDisplay
          class="result-display"
          :default-page-height="defaultPageHeight"
        />
      </div>
    </template>

    <!-- 测控圈次设置 -->
    <telemetry-plan-setting
      v-if="satellite"
      :menu="menu"
      :permissions="permissions"
    />

    <!-- 数传任务设置 -->
    <data-transmission-task-setting v-if="satellite"/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import PageHeader from 'components/ConstellationPageHeader'
import ConditionBar from './components/ConditionBar'
import TargetSelect from './components/TargetSelect'
import ResultDisplay from './components/ResultDisplay'
import MissionDisplay from './components/MissionDisplay'
import ImagingPlanning from './components/imagingPlanning'
import TelemetryPlanSetting from './components/settingDialog/TelemetryPlanSetting'
import DataTransmissionTaskSetting from './components/settingDialog/DataTransmissionTaskSetting'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  components: {
    PageHeader,
    ConditionBar,
    TargetSelect,
    ResultDisplay,
    MissionDisplay,
    ImagingPlanning,
    TelemetryPlanSetting,
    DataTransmissionTaskSetting
  },
  data () {
    return {
      defaultPageHeight: 0,
      path: '/'
    }
  },
  methods: {
    onSatelliteChange (satellite) {
      store.commit('missionPlanning/SET_SATELLITE', satellite)
    },
    onPageHeaderHeightChange (height) {
      this.defaultPageHeight = height
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.missionPlanning.satellite,
      taskType: (state) => state.missionPlanning.taskType,
      conditionBarCollapse: state => state.missionPlanning.collapse.conditionBar
    })
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.mission-planning__main-container {
  width: 100%;
  height: 100%;
  /* 星座 */
  & > .constellation-container {
    width: 100%;
  }

  /* 可见性分析条件 */
  & > .condition-bar {
    width: 100%;
    height: 8%;
  }

  /* 可见性分析区 */
  & > .planning-container {
    margin-top: 3px;
    width: 100%;
    height: 100%;
    background-color: #f1f1f1;
    display: flex;

    & > .left {
      width: 35%;
      //box-shadow: 0 2px 1px 0 rgba(0, 0, 0, 0.1);
      border: 1px solid #ebeef5;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .target-select,
      .mission-display {
        width: 100%;
      }

      /* 目标列表 */
      .target-select {
        background-color: white;
      }

      /* 已规划任务列表 */
      .mission-display {
        //height: calc(45% - 10px);
      }
    }

    /* 可见性分析结果 */
    & > .result-display {
      margin-left: 3px;
      width: calc(65% - 10px);
      height: 100%;
      border: 1px solid #ebeef5;
      background-color: #fff;
    }
  }
}
</style>
