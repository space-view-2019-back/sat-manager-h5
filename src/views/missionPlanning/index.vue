<template>
  <div class="mission-planning__main-container">
    <!-- 星座遥测包选择头 -->
    <PageHeader class="constellation-container"/>

    <!-- 任务规划条件 -->
    <ConditionBar class="condition-bar"/>
    <!--    成像规划-->
    <template v-if="taskType === '成像'">
      <imaging-planning/>
    </template>
    <!-- 任务规划区 -->
    <template v-else>
      <div v-if="satellite" class="planning-container">
        <div class="left">
          <TargetSelect class="target-select"/>
          <MissionDisplay class="mission-display"/>
        </div>

        <ResultDisplay class="result-display"/>
      </div>

      <!-- <InstructionChoseDialog v-if="satellite" /> -->
    </template>
    <ResultDisplay class="result-display"/>
    <!-- 测控圈次设置 -->
    <TelemetryPlanSetting v-if="satellite" :key="key.TelemetryPlanSetting"/>

    <!-- 数传任务设置 -->
    <DataTransmissionSetting
      v-if="satellite"
      :key="key.dataTransmissionSetting"
    />
  </div>
</template>

<script>
import { mapState } from "vuex";
import PageHeader from "./components/PageHeader";
import ConditionBar from "./components/ConditionBar";
import TargetSelect from "./components/TargetSelect";
import ResultDisplay from "./components/ResultDisplay";
import MissionDisplay from "./components/MissionDisplay";
// import InstructionChoseDialog from "./components/InstructionChoseDialog";
import ImagingPlanning from "./components/imagingPlanning";
import TelemetryPlanSetting from "./components/settingDialog/TelemetryPlanSetting";
import DataTransmissionSetting from "./components/settingDialog/DataTransmissionSetting";

export default {
  components: {
    PageHeader,
    ConditionBar,
    TargetSelect,
    ResultDisplay,
    MissionDisplay, // InstructionChoseDialog,
    ImagingPlanning,
    TelemetryPlanSetting,
    DataTransmissionSetting,
  },
  data () {
    return {
      key: {
        telemetryPlanSetting: "telemetryPlanSetting",
        dataTransmissionSetting: "dataTransmissionSetting",
      },
    };
  },
  mounted () {
    this.$EventBus.$on("resetTelemetryPlanSetting", () => {
      this.key.telemetryPlanSetting = this.$fun.getUUID();
    });
    this.$EventBus.$on("resetDataTransmissionSetting", () => {
      this.key.dataTransmissionSetting = this.$fun.getUUID();
    });
  },
  beforeDestroy () {
    this.$EventBus.$off("resetTelemetryPlanSetting");
    this.$EventBus.$off("resetDataTransmissionSetting");
  },
  methods: {},
  computed: {
    ...mapState({
      satellite: (state) => state.missionPlanning.satellite,
      taskType: (state) => state.missionPlanning.taskType,
    }),
  },
};
</script>

<style lang="scss" rel="stylesheet/scss">
.mission-planning__main-container {
  width: 100%;
  height: 100%;

  /* 星座 */
  & > .constellation-container {
    width: 100%;
    height: 5%;
  }

  /* 可见性分析条件 */
  & > .condition-bar {
    width: 100%;
    height: 8%;
  }

  /* 可见性分析区 */
  & > .planning-container {
    margin-top: 0.1%;
    width: 100%;
    height: 86.3%;
    background-color: #f1f1f1;
    display: flex;
    justify-content: space-between;

    & > .left {
      width: 35%;
      height: 100%;
      box-shadow: 0 2px 1px 0 rgba(0, 0, 0, 0.1);
      border: 1px solid #ebeef5;
      background-color: #fff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .target-select,
      .mission-display {
        background-color: #fff;
        width: 100%;
      }

      /* 仿真分析结果 */
      .target-select {
        height: 55%;
      }

      /* 已规划任务列表 */
      .mission-display {
        height: 44.9%;
      }
    }

    /* 可见性分析结果 */
    & > .result-display {
      width: 64.9%;
      height: 100%;
      box-shadow: 0 2px 1px 0 rgba(0, 0, 0, 0.1);
      border: 1px solid #ebeef5;
      background-color: #fff;
    }
  }
}
</style>
