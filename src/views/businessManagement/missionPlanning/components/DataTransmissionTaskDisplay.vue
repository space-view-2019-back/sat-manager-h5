<template>
  <u-table ref="plTable" :data="data" :border="false" fit highlight-current-row beautifyTable>
    <u-table-column align="center" type="index" label="序号" width="60"/>
    <u-table-column align="center" label="任务名称" prop="code" min-width="230"/>
    <u-table-column align="center" label="开始时间" prop="startTime" min-width="150"/>
    <u-table-column align="center" label="结束时间" prop="endTime" min-width="150"/>
    <u-table-column align="center" label="持续时间" prop="duration" min-width="80"/>
    <u-table-column align="center" label="数传模式" prop="modeDescription" min-width="80"/>
    <u-table-column align="center" label="目标名称" min-width="110">
      <template slot-scope="{row}">
        <p>{{ row.code.split('-')[1] }}</p>
      </template>
    </u-table-column>
    <u-table-column align="center" label="速传速率" prop="transmissionRate" min-width="80"/>
    <u-table-column align="center" label="上注圈次" prop="scheduledPlan.code" min-width="160"/>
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
