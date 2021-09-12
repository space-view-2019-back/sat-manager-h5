<template>
  <el-table
    :data="tableData"
    stripe
    height="100%"
    header-cell-class-name="table-header-style"
    style="width: 100%">
    <el-table-column
      prop="title"
      label="标题">
    </el-table-column>
    <el-table-column
      prop="message"
      label="详细信息"
      width="180">
    </el-table-column>
    <el-table-column
      prop="insertTime"
      label="时间"
      width="160">
    </el-table-column>
  </el-table>
</template>

<script>
import userProfileModel from 'api/sat-user/SubscribeModel'

export default {
  name: 'Information',
  data () {
    return {
      tableData: [],
      msgQuery: {
        current: 1,
        size: 10
      },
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
        const res = await userProfileModel.getUserMessage(this.msgQuery)
        const {
          data,
          data: {info}
        } = res
        if (data.status) {
          const {
            records = [],
            total = 0
          } = info
          this.tableData = records
          this.total = total
        }
      } catch (err) {
      }
    }
  }
}
</script>

<style scoped>

</style>
