<!-- 实时遥测组件 -->
<template>
  <el-table
    :data="tableData"
    header-cell-class-name="table-header-style"
    height="100%"
    stripe
    style="width: 100%">
    <el-table-column align="center" width="80" label="所属卫星" prop="satellite.cnName"/>
    <el-table-column align="center" label="站点" width="80" prop="sendStation.name"/>
    <el-table-column align="center" label="计划开始时间" prop="scheduledStartTime"/>
    <el-table-column align="center" label="计划结束时间" prop="scheduledEndTime"/>
  </el-table>
</template>

<script>

import moment from 'moment'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'

export default {
  name: 'RealTable',
  props: {
    satelliteIds: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data () {
    return {
      tableData: [],
    }
  },
  watch: {
    satelliteIds(newSatIds) {
      if (this.$arrayUtil.isNotEmpty(newSatIds)) {
        this.getData(newSatIds)
      }
    }
  },
  methods: {
    async getData (newSatIds) {
      const date1 = moment().subtract(12, 'hours').format('YYYY-MM-DD HH:mm:ss')
      const date2 = moment().subtract(-12, 'hours').format('YYYY-MM-DD HH:mm:ss')
      const res = await TaskPlanModel.getTaskPlanList(newSatIds, 1, date1, date2, false)
      const { data: { info, status } } = res
      if (status) {
        this.tableData = info
      }
    }
  }
}
</script>

<style scoped>

</style>

