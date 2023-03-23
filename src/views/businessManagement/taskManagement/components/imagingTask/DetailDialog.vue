<template>
  <el-dialog
    v-if="task && isVisible"
    width="80%"
    title="任务详情"
    v-loading="isLoading"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.6)"
    :visible.sync="isVisible">

    <!-- 数传任务详情 -->
    <el-descriptions
      class="description"
      title="成像任务详情"
      :column="4">

      <el-descriptions-item :span="4" label="任务指令">
        <u-table :data="task.planInstructions" stripe empty-text="暂无数据..." size="small" beautifyTable
                 :border="false" show-body-overflow="tooltip" style="width: 70vw;">
          <u-table-column label="序号" type="index" align="center" width="50"/>
          <u-table-column label="指令名称" align="center" width="220" prop="description"/>
          <u-table-column label="指令内容" align="center" min-width="200" prop="content"/>
        </u-table>
      </el-descriptions-item>

    </el-descriptions>

    <!-- 测控圈次详情 -->
    <el-descriptions
      v-if="task.telemetryPlan"
      :column="4"
      title="测控圈次详情"
      class="margin-top"
      style="margin-top: 8px">
      <el-descriptions-item label="圈次代号">
        {{ task.telemetryPlan.code }}
      </el-descriptions-item>
      <el-descriptions-item label="最高仰角">
        {{ task.telemetryPlan.maxElevation }}°
      </el-descriptions-item>
      <el-descriptions-item label="最低仰角">
        {{ task.telemetryPlan.minElevation }}°
      </el-descriptions-item>
      <el-descriptions-item label="值班人员">
        {{ task.telemetryPlan.caretakerUserName || '未设定' }}
      </el-descriptions-item>
      <el-descriptions-item label="预计开始时间">
        {{ task.telemetryPlan.scheduledStartTime }}
      </el-descriptions-item>
      <el-descriptions-item label="预计结束时间">
        {{ task.telemetryPlan.scheduledEndTime }}
      </el-descriptions-item>
      <el-descriptions-item label="实际开始时间">
        {{ task.telemetryPlan.actualStartTime || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="实际结束时间">
        {{ task.telemetryPlan.actualEndTime || '无' }}
      </el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>

<script>
import ImagingTaskModel from 'api/sat-basic/ImagingTaskModel'

export default {
  data () {
    return {
      isLoading: false,
      task: null,
      isVisible: false,
    }
  },
  methods: {
    async showDialog (task) {
      this.task = task
      this.isLoading = true
      this.isVisible = true
      await this.getDetail(task.id)
      this.isLoading = false
    },
    async getDetail (id) {
      let promise = await ImagingTaskModel.showDetail({ id })
      if(!promise.data.status) return
      this.$set(this.task, 'telemetryPlan', promise.data.info.telemetryPlan)
      this.$set(this.task, 'planInstructions', promise.data.info.insList)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-dialog {
  margin-top: 5vh !important;
}

::v-deep .el-dialog__body {
  height: 70vh;
  padding: 20px 50px;
  overflow-y: scroll;
}

.el-descriptions {
  margin-bottom: 25px;

  ::v-deep .el-descriptions__table td {
    border-bottom: unset !important;
  }

  ::v-deep .el-descriptions-row {
    height: 50px;

    ::v-deep .el-descriptions-item__label {
      font-weight: bold;
    }
  }
}

/* 数传数据详情 */
.data-detail {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;

  .description {
    width: 75%;
  }

  .quality-chart {
    position: absolute;
    right: 5%;
    width: 30%;
  }
}
</style>
