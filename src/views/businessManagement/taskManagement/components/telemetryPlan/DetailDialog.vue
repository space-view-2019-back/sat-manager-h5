<template>
  <el-dialog
    v-if="plan"
    top="5vh"
    width="90%"
    title="圈次详情"
    :visible.sync="isVisible">

    <el-descriptions
      title="遥测帧详情"
      class="frame-quality"
      :column="4">
      <el-descriptions-item label="总帧数">
        {{ frameQuality.summary.totalCount }}
      </el-descriptions-item>
      <el-descriptions-item label="正确帧">
        {{ frameQuality.summary.rightCount }}
      </el-descriptions-item>
      <el-descriptions-item label="异常帧">
        {{ frameQuality.summary.errorCount }}
      </el-descriptions-item>
      <el-descriptions-item label="帧质量">
        {{ (frameQuality.summary.rightCount / frameQuality.summary.totalCount).toFixed(4) * 100 }}%
      </el-descriptions-item>
    </el-descriptions>
    <RealTimeFrame
      v-if="isVisible"
      class="frame-quality-chart"
      :plan="plan"
      :satellite-id="this.satellite.id"/>

    <div class="instruction-detail">
      <p class="title">指令详情</p>
      <div class="right-btns">
        <el-button type="text" @click="openBatchInsDialog">批量新增</el-button>
        <el-button type="text" @click="instructionPicker.isVisible = true">新增指令</el-button>
      </div>
    </div>
    <plan-instruction-table
      :data="insList"
      @refreshData="getPlanInstructions()"
    />

    <BatchInstructionDialog ref="batchInsRef" @onBatchInsSelected="onBatchInsSelected" />

    <el-dialog
      top="5vh"
      title="新增圈次指令"
      append-to-body
      :visible.sync="instructionPicker.isVisible">
      <instruction-picker
        v-if="satellite"
        :satelliteId="Number(satellite.id)"
        :isShowInsContent="true"
        :tableHeight="getInstructionPickerHeight"
        @onInsSelected="onInsSelected"/>
    </el-dialog>

    <!-- <span class="add-task-ins" @click="instructionPicker.isVisible=true">
      ＋新增圈次指令
    </span> -->

    <div>
      <p class="title">分系统异常</p>
      <el-alert
        v-if="!plan.errorLog"
        title="暂无分系统异常..."
        type="info"
        :closable="false"
        center
        show-icon>
      </el-alert>
      <template v-else>
        <el-alert
          v-for="(item,index) in Object.values( JSON.parse(plan.errorLog))"
          style="margin-bottom: 5px"
          :key="index"
          type="error"
          :title="`${item.type}分系统`"
          :description="`${item.description}`"
          :closable="false"
          show-icon>
        </el-alert>
      </template>
    </div>

    <div>
      <p class="title">值班日志</p>
      <el-alert
        v-if="!plan.dutyLog"
        title="暂无值班日志..."
        type="info"
        :closable="false"
        center
        show-icon>
      </el-alert>
      <el-alert
        v-else
        type="success"
        :title="plan.dutyLog"
        :closable="false"
      >
      </el-alert>
    </div>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import enums from '../../enums/enums'
import RealTimeFrame from './RealTimeFrame'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'
import InstructionPicker from 'components/InstructionPicker'
import PlanInstructionTable from './PlanInstructionTable'
import BatchInstructionDialog from "./BatchInstructionDialog"

export default {
  components: {
    RealTimeFrame,
    InstructionPicker,
    PlanInstructionTable,
    BatchInstructionDialog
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
      isVisible: false,
      instructionPicker: {
        isVisible: false
      }
    }
  },
  methods: {
    /* 批量指令对话框 */
    openBatchInsDialog(){
      this.$refs.batchInsRef.showDialog(this.plan)
    },
    showDialog (plan) {
      this.plan = plan
      this.isVisible = true
      this.getFrameQuality()
      this.getPlanInstructions()
    },
    async getFrameQuality () {
      let promise = await TelemetryFrameModel.getFrameQuality(this.plan.id)
      this.frameQuality.summary = promise.data.info
    },
    async getPlanInstructions () {
      let promise = await TelemetryPlanModel.getTelemetryPlanIns(this.plan.id)
      this.insList = promise.data.info
    },
    /**
     * 指令批量添加
     */
    async onBatchInsSelected(insArr) {
      let batchIns = {
        telemetryPlanId: this.plan.id,
        instructionList: insArr,
      }
      let promise = await TelemetryPlanModel.saveOrUpdateBatchPlanIns(batchIns)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('批量添加成功!')
        this.$refs.batchInsRef.resetDialog(true)
        await this.getPlanInstructions()
      } else {
        this.$refs.batchInsRef.resetDialog(false)
      }
    },
    onInsSelected (ins) {
      let planIns = {
        instructionType: ins.type,
        content: ins.content,
        instructionId: ins.id,
        description: ins.name,
        taskType: 1,
        telemetryPlanId: this.plan.id
      }
      this.savePlanIns(planIns)
    },
    /**
     * 新增圈次指令
     */
    async savePlanIns (ins) {
      let promise = await TelemetryPlanModel.saveOrUpdatePlanIns(ins)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('圈次指令添加成功!')
        this.instructionPicker.isVisible = false
        await this.getPlanInstructions()
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite
    }),
    getInstructionPickerHeight () {
      return document.body.offsetHeight * 0.8 - 90
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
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
  margin-bottom: unset;
}

.frame-quality-chart {
  width: 100%;
  height: 240px !important;
  margin-bottom: 25px;
}

.add-task-ins {
  margin: 20px 0;
  display: block;
  text-align: center;
  line-height: 32px;
  cursor: pointer;
  box-shadow: 0 0 1px 1px #D9D9D9;
  border: 1px dashed #D9D9D9;
  border-radius: 5px;
}

.instruction-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
}
</style>
