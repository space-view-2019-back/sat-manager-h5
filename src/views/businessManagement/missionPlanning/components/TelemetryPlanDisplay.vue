<template>
  <u-table ref="plTable" :data="data" :border="false" fit highlight-current-row beautifyTable>
    <u-table-column align="center" type="index" label="序号" width="70"/>
    <u-table-column align="center" label="名称" prop="code" min-width="160"/>
    <u-table-column align="center" label="站点" prop="station" min-width="80"/>
    <u-table-column align="center" label="计划开始时间" prop="scheduledStartTime" min-width="155"/>
    <u-table-column align="center" label="计划结束时间" prop="scheduledEndTime" min-width="155"/>
    <u-table-column align="center" label="计划时长(min)" min-width="110">
      <template slot-scope="scope">
        <div v-if="scope.row.scheduledDuration"
             v-text="parseFloat(scope.row.scheduledDuration).toFixed(2)"/>
        <div v-else v-text="'暂无'" style="color: gray;"/>
      </template>
    </u-table-column>
    <u-table-column align="center" label="最高仰角(°)" prop="maxElevation" min-width="100">
      <template slot-scope="scope">
        <div v-if="scope.row.maxElevation"
             v-text="parseFloat(scope.row.maxElevation).toFixed(2)"/>
        <div v-else v-text="'暂无'" style="color: gray;"/>
      </template>
    </u-table-column>
  </u-table>
</template>

<script>
export default {
  name: 'TelemetryPlanDisplay',
  props: {
    data: {
      type: Object
    }
  },
  methods: {}
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>

</style>
