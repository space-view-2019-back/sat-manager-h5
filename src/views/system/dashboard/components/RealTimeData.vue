<!-- 实时遥测组件 -->
<template>
  <el-table
    :data="tableData"
    header-cell-class-name="table-header-style"
    height="100%"
    stripe
    style="width: 100%">
    <el-table-column align="center" label="参数名" prop="paraName"/>
    <el-table-column align="center" label="工程值"  prop="paramValueDetail"/>
    <el-table-column align="center" label="星上时间"  prop="satelliteTime"/>
  </el-table>
</template>

<script>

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
    }
  }
}
</script>

<style scoped>

</style>

