<!-- 实时遥测组件 -->
<template>
  <el-table
    :data="tableData"
    header-cell-class-name="table-header-style"
    height="100%"
    stripe
    style="width: 100%">
    <el-table-column align="center" width="80" label="所属卫星" prop="satellite.cnName"/>
    <el-table-column align="center" label="站点" width="80" prop="stationInfo.name"/>
    <el-table-column align="center" label="计划时长(min)" prop="scheduledDuration"/>
    <el-table-column align="center" label="最高仰角(°)" prop="maxElevation"/>
  </el-table>
</template>

<script>

import moment from 'moment'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'

export default {
  name: 'RealTable',
  data () {
    return {
      tableData: [],
      page: {
        size: 20,
        total: 0,
        current: 1
      },
      total: 0
    }
  },
  created () {
    this.getData()
  },
  methods: {
    async getData () {
      const date1 = moment().subtract(12, 'hours').format('YYYY-MM-DD HH:mm:ss')
      const date2 = moment().subtract(-12, 'hours').format('YYYY-MM-DD HH:mm:ss')
      const res = await TaskPlanModel.getPlansByConditionPaging('7', 1
        , date1, date2, null, null, this.page)
      const { data: { info: { records, total }, status } } = res
      if (status) {
        this.tableData = records
        this.total = total
      }
    }
  }
}
</script>

<style scoped>

</style>

