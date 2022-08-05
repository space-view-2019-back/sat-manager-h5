<template>

  <el-table
    ref="relatable"
    :data="tableData"
    :row-class-name="rowClass"
    class="real-dash-table"
    header-cell-class-name="table-header-style"
    height="100%"
    stripe
    style="width: 100%">
    <el-table-column align="center" label="参数代号" prop="paraCode" width="120"/>
    <el-table-column align="center" label="参数名" prop="paraName" min-width="300"/>
    <el-table-column align="center" label="源码值" prop="rawValue" min-width="150"/>
    <el-table-column align="center" label="工程值" prop="paramValueDetail" min-width="220"/>
    <el-table-column align="center" label="星上时间" prop="satelliteTime" min-width="200"/>
    <el-table-column align="center" label="更新时间" prop="insertTime" min-width="200"/>
  </el-table>
</template>

<script>
import userProfileModel from 'api/sat-basic/SubscribeModel'

export default {
  name: 'RealTable',
  data () {
    return {
      tableData: [],
      total: 0,
      rowIndex: -1
    }
  },
  created () {
    this.getData()
  },
  mounted () {
  },
  methods: {
    // 请求数据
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
      const data = this.tableData.findIndex(v => {
        return v.paramId === id
      })
      this.rowIndex = data
      if (data >= 0) {
        // 设置table滚动位置
        this.$refs.relatable.bodyWrapper.scrollTop = data * 48
      }
    },
    // 高亮用户选择行
    rowClass ({ rowIndex }) {
      if (this.rowIndex === rowIndex) return 'bg-row'
      return ''
    }
  }
}
</script>

<style lang="scss">
.real-dash-table {
  tr, td {
    padding: 0 5px !important;
    height: 48px;
    line-height: 48px;
  }

  .bg-row {
    background-color: #BFBFBF !important;

    td {
      background-color: #BFBFBF !important;
    }
  }
}
</style>
