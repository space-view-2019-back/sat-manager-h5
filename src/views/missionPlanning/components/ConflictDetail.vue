<template>
  <el-dialog
    v-if="conflictResult"
    title="冲突详情"
    :visible.sync="isVisible"
    append-to-body>
    <el-form label-position="top" label-width="80px">
      <el-form-item label="冲突原因" class="item">
        <span class="description">
          {{ conflictResult.conflictDescription }}
        </span>
      </el-form-item>

      <el-form-item
        v-if="conflictResult.telemetryPlans.length"
        class="item"
        label="冲突测控">
        <u-table
          fit stripe beautifyTable size="small"
          :data="conflictResult.telemetryPlans"
          style="width: 100%">
          <u-table-column label="序号" type="index" min-width="60"/>
          <u-table-column label="代号" prop="code" min-width="180"/>
          <u-table-column label="预计开始时间" prop="scheduledStartTime" min-width="180"/>
          <u-table-column label="预计结束时间" prop="scheduledEndTime" min-width="180"/>
        </u-table>
      </el-form-item>

      <el-form-item
        v-if="conflictResult.dataTransmissionTasks.length"
        class="item"
        label="冲突数传">
        <u-table
          fit stripe beautifyTable size="small"
          :data="conflictResult.dataTransmissionTasks"
          style="width: 100%">
          <u-table-column label="序号" type="index" width="180"/>
          <u-table-column label="代号" prop="code" width="180"/>
          <u-table-column label="预计开始时间" prop="scheduledStartTime" width="180"/>
          <u-table-column label="预计结束时间" prop="scheduledEndTime" width="180"/>
        </u-table>
      </el-form-item>

      <el-form-item
        v-if="conflictResult.imagingTasks.length"
        class="item"
        label="冲突成像">
        <u-table
          fit stripe beautifyTable size="small"
          :data="conflictResult.imagingTasks"
          style="width: 100%">
          <u-table-column label="序号" type="index" width="180"/>
          <u-table-column label="代号" prop="code" width="180"/>
          <u-table-column label="预计开始时间" prop="scheduledStartTime" width="180"/>
          <u-table-column label="预计结束时间" prop="scheduledEndTime" width="180"/>
        </u-table>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script>
export default {
  data () {
    return {
      isVisible: false,
      conflictResult: null
    }
  },
  methods: {
    openDialog (conflictResult) {
      this.conflictResult = conflictResult
      this.isVisible = true
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-dialog__body {
  padding-top: 10px;
}

.item {
  margin-bottom: 0;

  .description {
    color: darkred;
  }

  ::v-deep .el-form-item__label {
    font-size: 13px;
    font-weight: bold;
    padding-bottom: 0;
  }
}
</style>
