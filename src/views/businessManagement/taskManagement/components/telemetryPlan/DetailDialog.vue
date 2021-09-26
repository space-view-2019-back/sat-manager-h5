<template>
  <el-dialog
    v-if="plan"
    width="90%"
    title="圈次详情"
    :visible.sync="isVisible">

    <p class="title">遥测帧详情</p>
    <div class="frame-quality" v-if="isVisible">
      <RealTimeFrame
        class="real-time-frame"
        :plan="plan"
        :satellite-id="this.satellite.id"/>
      <QualityChart
        class="quality-chart"
        v-if="frameQuality.summary"
        :right-count="frameQuality.summary.rightCount"
        :error-count="frameQuality.summary.errorCount"/>
    </div>

  </el-dialog>
</template>

<script>
import enums from '../../enums/enums'

import RealTimeFrame from './RealTimeFrame'
import QualityChart from '../common/QualityChart'

import TelemetryPlanModel from 'api/sat-task/TelemetryPlanModel'
import { mapState } from 'vuex'

export default {
  components: {
    RealTimeFrame,
    QualityChart
  },
  data () {
    return {
      enums: enums,
      plan: null,
      frameQuality: {
        summary: [],
        detail: []
      },
      isVisible: false
    }
  },
  methods: {
    async showDialog (plan) {
      this.plan = plan
      await this.getFrameQuality()
      this.isVisible = true
    },
    async getFrameQuality () {
      let promise = await TelemetryPlanModel.getFrameQuality(this.plan.id)
      this.frameQuality.summary = promise.data.info
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/deep/ .el-dialog {
  margin-top: 9vh !important;
}

/deep/ .el-dialog__body {
  height: 70vh;
  padding: 30px 50px;
  overflow-y: scroll;
}

.title {
  color: #303133;
  font-weight: bold;
  font-size: 16px;
}

.el-descriptions {
  margin-bottom: 25px;

  /deep/ .el-descriptions__table td {
    border-bottom: unset !important;
  }

  /deep/ .el-descriptions-row {
    height: 50px;

    /deep/ .el-descriptions-item__label {
      font-weight: bold;
    }
  }
}

.frame-quality {
  display: flex;
  width: 100%;
  height: 200px;
  margin-bottom: 25px;

  .real-time-frame {
    width: 75%;
  }

  .quality-chart {
    margin-top: -40px;
    width: 25%;
  }
}
</style>
