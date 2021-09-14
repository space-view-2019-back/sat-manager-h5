<template>
  <el-table
    ref="FollowTable"
    :data="tableData"
    header-cell-class-name="table-header-style"
    height="100%"
    style="width: 100%">
    <el-table-column label="参数代号" prop="paraCode" width="90"/>
    <el-table-column label="参数名" width="150">
      <template slot-scope="{row}">
        <span v-text="row.paraName" class="active-name" @click="getItem(row)"></span>
      </template>
    </el-table-column>>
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
          info[v].forEach(s => {
            if (s.params.length > 0) {
              arr = [...arr, ...s.params]
            }
          })
        })
        console.log(arr)
        this.tableData = arr.slice(1, 20)
      }
    },
    getItem (row) {
      this.$emit('getItem', row)
    }
  }
}
</script>

<style scoped>
  .active-name {
    cursor: pointer;
  }
</style>
