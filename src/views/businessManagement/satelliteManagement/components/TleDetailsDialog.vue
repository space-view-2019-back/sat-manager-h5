<template>
  <el-dialog
    title="TLE详情"
    :visible.sync="dialogVisible"
    width="80%"
    :before-close="handleClose"
    destroy-on-close
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">时间范围：</span>
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          :picker-options="pickerOptions"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd HH:mm:ss"
          align="left"
          @change="handleDateChange"
          :clearable="false"
        >
        </el-date-picker>
      </div>
      <div class="condition-bar-right">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          @click="exportTLE"
          :disabled="tleList.length === 0"
          >导 出</el-button
        >
      </div>
    </div>
    <div class="dialog__body-tle-container">
      <vxe-table
        ref="satelliteTable"
        show-overflow
        :height="tableHeight"
        :loading="loading"
        :data="tleList"
        :row-config="{ height: 48, isHover: true }"
        stripe
        align="center"
      >
        <vxe-column type="seq" title="序号" width="80"></vxe-column>
        <vxe-column field="name" title="名称" width="220"></vxe-column>
        <vxe-column field="insertTime" title="两行数获取时间" width="220"></vxe-column>
        <vxe-column field="tleTime" title="两行数星历时间" width="220"></vxe-column>
        <vxe-column field="tleLine1" title="两行数第一行" min-width="300"></vxe-column>
        <vxe-column field="tleLine2" title="两行数第二行" min-width="300"></vxe-column>
      </vxe-table>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="dialogVisible = false">关 闭</el-button>
    </span>
  </el-dialog>
</template>
<script>
import TleModel from 'api/sat-space-dynamics/TleModel'

export default {
  data() {
    return {
      dialogVisible: false,
      pickerOptions: {
        shortcuts: [
          {
            text: '最近15天',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 15)
              picker.$emit('pick', [start, end])
            },
          },
          {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
              picker.$emit('pick', [start, end])
            },
          },
          {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
              picker.$emit('pick', [start, end])
            },
          },
        ],
      },
      dateRange: [], // 默认最近15天
      satelliteId: '',
      tableHeight: 0,
      loading: false,
      tleList: [],
    }
  },
  methods: {
    resetDateRange() {
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 15)
      const end = new Date()
      this.dateRange = [
        this.$dateUtil.formatByDefault(start),
        this.$dateUtil.formatByDefault(end),
      ]
    },
    handleClose(done) {
      done()
    },
    openDialog(id) {
      this.resetDateRange()
      this.dialogVisible = true
      this.satelliteId = id
      this.getTLE()
      // 在对话框显示后获取容器高度
      this.$nextTick(() => {
        const tleContainer = document.querySelector('.dialog__body-tle-container')
        if (tleContainer) {
          this.tableHeight = tleContainer.clientHeight
        }
      })
    },
    async handleDateChange() {
      await this.getTLE()
    },
    async getTLE() {
      if (!this.satelliteId) {
        this.$message.error('缺少卫星ID')
        this.tleList = []
        return
      }
      if (!this.dateRange || this.dateRange.length !== 2) {
        this.$message.error('请选择时间范围')
        this.tleList = []
        return
      }
      this.loading = true
      const { data } = await TleModel.getTLE(
        this.satelliteId,
        this.dateRange[0],
        this.dateRange[1]
      )
      if (data.status) {
        this.tleList = data.info
      }
      this.loading = false
    },
    exportTLE() {
      this.$refs.satelliteTable.exportData()
    },
  },
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  .el-dialog__body {
    height: calc(70vh - 180px);
    overflow: hidden;
    .condition-bar {
      height: 48px;
      display: flex;
      align-items: center;
      .put-item {
        margin-right: 10px;
      }
      .condition-bar-right {
        margin-left: auto;
      }
    }
    .dialog__body-tle-container {
      height: calc(100% - 48px);
      overflow-y: auto;
    }
  }
}
</style>
