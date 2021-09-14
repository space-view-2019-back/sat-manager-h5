<template>
  <el-table
    :data="tableData"
    header-cell-class-name="table-header-style"
    height="100%"
    stripe
    ref="relatable"
    style="width: 100%">
    <el-table-column label="参数代号" prop="paraCode" />
    <el-table-column label="参数名" prop="paraName"/>
    <el-table-column label="源码值" prop="rawValue"/>
    <el-table-column label="工程值" prop="paramValueDetail"/>
    <el-table-column label="星上时间" prop="satelliteTime" width="135"/>
    <el-table-column label="更新时间" prop="insertTime" width="135"/>
  </el-table>
</template>

<script>
import userProfileModel from 'api/sat-user/SubscribeModel'

export default {
  name: 'RealTable',
  data () {
    return {
      tableData: [],
      total: 0
    }
  },
  created () {
    this.getData()
  },
  methods: {
    async getData () {
      this.loading = true
      try {
        const res = await userProfileModel.queryLatestAndSubscribe()
        const {
          data,
          data: { info }
        } = res
        if (data.status) {
          this.tableData = info
        }
      } catch (err) {
      }
    },
    // 跳转到表格对应位置
    setCurrent (row) {
      const { id } = row
      const data = this.tableData.filter(v => {
        return v.paramId === id
      })
      if (data) {
        this.$refs.relatable.setCurrentRow(data[0])
      }
    }
  }
}
</script>

<style scoped>

</style>
