<template>
  <div v-if="permissions.includes(`${menu.id}:showPlan`)">
    <h1 style="text-align: center">遥测计划总览</h1>
    <!-- 全部用户信息显示 -->
    <u-table :data="tableData" element-loading-text="拼命加载中" v-loading.body="isTableLoading"
             beautifyTable :border="false" fit highlight-current-row stripe>
      <u-table-column align="center" label="序号" type="index" width="70"/>
      <u-table-column align="center" label="名称" prop="code" min-width="140"/>
      <u-table-column align="center" label="站点" prop="station" min-width="130"/>
      <u-table-column align="center" label="计划开始时间" prop="scheduledStartTime" min-width="160"/>
      <u-table-column align="center" label="计划结束时间" prop="scheduledEndTime" min-width="160"/>
      <u-table-column align="center" label="时长(min)" prop="scheduledDuration" min-width="160">
        <template slot-scope="scope">
          <div v-text="parseFloat(scope.row.scheduledDuration).toFixed(2)"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="最高仰角(°)" prop="maxElevation" min-width="160">
        <template slot-scope="scope">
          <div v-text="parseFloat(scope.row.maxElevation).toFixed(2)"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="160"/>
    </u-table>
  </div>
</template>

<script>
import TelemetryPlanModel from 'api/TelemetryPlanModel'

export default {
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
      tableData: [], // 表格的数据
      isTableLoading: false // 数据加载等待动画
    }
  },
  mounted () {
    this.getLatestScheduleJob()
  },
  methods: {
    async getLatestScheduleJob () {
      this.isTableLoading = true
      let promise = await TelemetryPlanModel.getLatestScheduleJob(100)
      this.tableData = promise.data
      this.isTableLoading = false
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">

</style>
