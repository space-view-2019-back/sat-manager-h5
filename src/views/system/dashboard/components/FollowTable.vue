<template>
  <el-table
    ref="FollowTable"
    :data="tableData"
    header-cell-class-name="table-header-style"
    height="100%"
    style="width: 100%">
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
import userProfileModel from 'api/sat-basic/SubscribeModel'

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
