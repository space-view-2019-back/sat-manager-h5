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

    <p class="title">指令详情</p>
    <u-table :data="insList" stripe empty-text="暂无数据..." beautifyTable
             :border="false" show-body-overflow="tooltip">
      <u-table-column label="序号" type="index" align="center" width="50"/>
      <u-table-column label="指令名称" align="center" min-width="220" prop="description"/>
      <u-table-column label="指令内容" align="center" min-width="220" prop="content"/>
      <u-table-column label="发送进度" align="center" min-width="800">
        <template slot-scope="{row}">
          <InstructionSteps :instruction="row"/>
        </template>
      </u-table-column>
    </u-table>

  </el-dialog>
</template>

<script>
import enums from '../../enums/enums'

import QualityChart from '../common/QualityChart'
import RealTimeFrame from './RealTimeFrame'
import InstructionSteps from './InstructionSteps'

import TelemetryPlanModel from 'api/sat-task/TelemetryPlanModel'
import { mapState } from 'vuex'

export default {
  components: {
    QualityChart,
    RealTimeFrame,
    InstructionSteps
  },
  data () {
    return {
      enums: enums,
      plan: null,
      frameQuality: {
        summary: [],
        detail: []
      },
      insList: [],
      isVisible: false
    }
  },
  methods: {
    async showDialog (plan) {
      this.plan = plan
      await this.getFrameQuality()
      await this.getPlanInstructions()
      this.isVisible = true
    },
    async getFrameQuality () {
      let promise = await TelemetryPlanModel.getFrameQuality(this.plan.id)
      this.frameQuality.summary = promise.data.info
    },
    async getPlanInstructions () {
      let promise = await TelemetryPlanModel.getTelemetryPlanIns(this.plan.id)
      this.insList = promise.data.info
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
  margin-top: 5vh !important;
}

/deep/ .el-dialog__body {
  height: 80vh;
  padding: 20px 50px;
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
