<template>
  <el-table
    ref="FollowTable"
    :data="tableData"
    header-cell-class-name="table-header-style"
    height="100%"
    style="width: 100%">
    <el-table-column label="参数代号" prop="paraCode" width="90"/>
    <el-table-column label="参数名" prop="paraName" width="150"/>
    <el-table-column label="源码值" prop="rawValue"/>
    <el-table-column label="工程值" prop="paramValueDetail"/>
  </el-table>
</template>

<script>
import UserModel from 'api/sat-user/UserModel'

export default {
  name: 'FollowTable',
  data () {
    return {
      tableData: []
    }
  },
  created () {
    this.getData()
  },
  methods: {
    // 查询用户订阅组信息及其下参数信息
    async getData () {
      const res = await UserModel.queryAllGroup()
      const {
        data: {
          status,
          info
        }
      } = res
      if (status) {
        let arr = []
        Object.keys(info).forEach(v => {
          if (info[v][0].params && info[v][0].params.length > 0) {
            arr = [...arr, ...info[v][0].params]
          }
        })
        console.log(arr)
        this.tableData = arr.slice(1, 20)
      }
    }
  }
}
</script>

<style scoped>

</style>
