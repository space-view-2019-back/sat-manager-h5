<template>
  <el-dialog
    title="星间相对关系图"
    :visible.sync="dialogVisible"
    :before-close="handleClose"
    destroy-on-close
    fullscreen
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <div class="put-item">
        <span class="put-title">卫星选择：</span>
        <el-cascader
          v-model="satelliteIds"
          :options="satelliteCascader"
          :props="cascaderProps"
          collapse-tags
          clearable
          style="width: 320px"
        ></el-cascader>
      </div>
      <div class="condition-bar-right">
        <el-button
          type="primary"
          icon="el-icon-search"
          @click="handleQuery"
          :loading="loading"
          >查 询</el-button
        >
      </div>
    </div>
    <div class="dialog__body-relative-relation-container">
      <RelativeRelationChart1 :chart1Data="chart1Data" />
      <RelativeRelationChart2 :chart2Data="chart2Data" />
      <RelativeRelationChart3 :chart3Data="chart3Data" />
      <RelativeRelationChart4 :chart4Data="chart4Data" />
      <RelativeRelationChart5 :chart5Data="chart5Data" />
      <RelativeRelationChart6 :chart6Data="chart6Data" />
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="dialogVisible = false">关 闭</el-button>
    </span>
  </el-dialog>
</template>
<script>
import RelativeRelationChart1 from './RelativeRelationChart1'
import RelativeRelationChart2 from './RelativeRelationChart2'
import RelativeRelationChart3 from './RelativeRelationChart3'
import RelativeRelationChart4 from './RelativeRelationChart4'
import RelativeRelationChart5 from './RelativeRelationChart5'
import RelativeRelationChart6 from './RelativeRelationChart6'
import OrbitModel from '@/api/sat-space-dynamics/OrbitModel'

export default {
  components: {
    RelativeRelationChart1,
    RelativeRelationChart2,
    RelativeRelationChart3,
    RelativeRelationChart4,
    RelativeRelationChart5,
    RelativeRelationChart6,
  },
  props: {
    satelliteCascader: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: false,
      cascaderProps: {
        multiple: true,
      },
      satelliteIds: [],
      loading: false,
      chart1Data: [],
      chart2Data: [],
      chart3Data: [],
      chart4Data: [],
      chart5Data: [],
      chart6Data: [],
    }
  },
  methods: {
    handleClose(done) {
      this.resetChartData()
      done()
    },
    openDialog() {
      this.dialogVisible = true
    },
    async handleQuery() {
      this.resetChartData()
      if (!this.satelliteIds.length) {
        this.$message.error('请选择卫星')
        return
      }
      this.loading = true
      try {
        const satelliteIdList = this.satelliteIds.map((e) => e[e.length - 1])
        const { data } = await OrbitModel.meanOrbitElementChart(satelliteIdList)
        if (data.status) {
          this.$message.success('查询成功')
          console.log(data.info)
          this.chart1Data = data.info['1']
          this.chart2Data = data.info['2']
          this.chart3Data = data.info['3']
          this.chart4Data = data.info['4']
          this.chart5Data = data.info['5']
          this.chart6Data = data.info['6']
        }
      } finally {
        this.loading = false
      }
    },
    resetChartData() {
      this.chart1Data = []
      this.chart2Data = []
      this.chart3Data = []
      this.chart4Data = []
      this.chart5Data = []
      this.chart6Data = []
    },
  },
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  .el-dialog__body {
    height: calc(100vh - 200px);
    overflow: hidden;
    .condition-bar {
      height: 48px;
      display: flex;
      align-items: center;

      .condition-bar-right {
        margin-left: auto;
        display: flex;
        align-items: center;
      }
    }
    .put-item {
      margin-right: 10px;
      .put-title {
        margin-right: 10px;
      }
    }
    .dialog__body-relative-relation-container {
      height: calc(100% - 48px);
      overflow-y: auto;
      // grid布局，两行三列
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: 10px;
    }
  }
}
</style>
