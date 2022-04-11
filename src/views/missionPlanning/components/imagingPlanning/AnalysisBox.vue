<template>
  <div class="analysis-box-container">
    <!-- 分析步骤 -->
    <analysis-steps
      class="analysis-steps"
    />

    <!-- 目标选择 -->
    <analysis-target-box
      v-if="currentStep===1"
      class="analysis-box"
    />

    <!-- 粗分析结果 -->
    <analysis-rough-result
      v-if="currentStep===2"
      class="analysis-box"
    />

    <!-- 细分析结果 -->
    <analysis-detailed-result
      v-if="currentStep===3"
      class="analysis-box"
    />

    <!-- 最终分析结果 -->
    <analysis-final-result
      v-if="currentStep===4"
      class="analysis-box"
    />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import AnalysisSteps from './AnalysisSteps'
import AnalysisTargetBox from './AnalysisTargetBox'
import AnalysisRoughResult from './AnalysisRoughResult'
import AnalysisDetailedResult from './AnalysisDetailedResult'
import AnalysisFinalResult from './AnalysisFinalResult'

export default {
  name: 'AnalysisBox',
  components: {
    AnalysisSteps,
    AnalysisTargetBox,
    AnalysisRoughResult,
    AnalysisDetailedResult,
    AnalysisFinalResult
  },
  data () {
    return {}
  },
  methods: {},
  computed: {
    ...mapState({
      currentStep: state => state.imagingPlanning.currentStep
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.analysis-box-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #FFFFFF7A;

  .analysis-steps {
    width: 100%;
    padding-top: 5px;
    height: 55px;
    background-color: #E0D7D790;
    backdrop-filter: blur(1px);
  }

  .analysis-box {
    width: 100%;
    height: calc(100% - 60px);
    background-color: white;
  }
}
</style>
