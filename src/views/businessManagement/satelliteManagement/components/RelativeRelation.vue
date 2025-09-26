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
          filterable
          style="width: 320px"
        ></el-cascader>
      </div>
      <div class="put-item">
        <span class="put-title">时间选择：</span>
        <el-date-picker
          popper-class="date-picker-popper-no-minutes"
          v-model="dateTime"
          type="datetime"
          value-format="yyyy-MM-dd HH:00:00"
          format="yyyy-MM-dd HH:00"
          align="left"
          :clearable="false"
          style="width: 320px"
        ></el-date-picker>
      </div>
      <el-button
        type="primary"
        plain
        icon="el-icon-arrow-left"
        @click="handleQueryPreviousHour"
        >前1小时</el-button
      >
      <el-button type="primary" plain @click="handleQueryNextHour"
        >后1小时
        <i class="el-icon-arrow-right el-icon--right"></i>
      </el-button>
      <!-- <div class="put-item" v-if="chart7Data.length">
        <span class="put-title">时间信息：</span>
        <div class="time-info">
          <el-descriptions :column="4" :colon="false">
            <el-descriptions-item
              v-for="item in chart7Data"
              :key="item.id"
              :label="item.sat"
            >
              : {{ item.key1 }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div> -->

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
import moment from 'moment'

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
      // chart7Data: [],
      dateTime: '',
    }
  },
  methods: {
    handleQueryPreviousHour() {
      this.dateTime = moment(this.dateTime)
        .subtract(1, 'hour')
        .format('YYYY-MM-DD HH:00:00')
      this.handleQuery()
    },
    handleQueryNextHour() {
      this.dateTime = moment(this.dateTime).add(1, 'hour').format('YYYY-MM-DD HH:00:00')
      this.handleQuery()
    },
    handleClose(done) {
      this.resetChartData()
      done()
    },
    resetDateTime() {
      this.dateTime = moment().format('YYYY-MM-DD HH:00:00')
    },
    openDialog() {
      this.resetDateTime()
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
        const dateTime = this.dateTime
        const { data } = await OrbitModel.meanOrbitElementChart(dateTime, satelliteIdList)
        if (data.status) {
          this.$message.success('查询成功')
          console.log(data.info)
          this.chart1Data = data.info['1']
          this.chart2Data = data.info['2']
          this.chart3Data = data.info['3']
          this.chart4Data = data.info['4']
          this.chart5Data = data.info['5']
          this.chart6Data = data.info['6']
          // this.chart7Data = data.info['7']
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
      // this.chart7Data = []
    },
  },
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  .el-dialog__body {
    height: calc(100vh - 160px);
    padding: 16px;
    overflow: hidden;
    .condition-bar {
      height: 98px;
      display: flex;
      align-items: center;

      .condition-bar-right {
        margin-left: auto;
        display: flex;
        align-items: center;
      }
    }
    .put-item {
      display: flex;
      align-items: center;
      margin-right: 10px;
      .put-title {
        margin-right: 10px;
      }
    }
    .dialog__body-relative-relation-container {
      height: calc(100% - 98px);
      // overflow-y: auto;
      // grid布局，两行三列
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: 10px;
    }
    .time-info {
      height: 68px;
      width: 800px;
      overflow: auto;
      border: 1px solid #e6e6e6;
      border-radius: 8px;
      padding: 4px 8px;
    }
  }
  .el-descriptions {
    .el-descriptions-item__cell {
      padding-bottom: 4px !important;
    }
  }
}
</style>
<style lang="scss">
.date-picker-popper-no-minutes {
  .el-time-spinner {
    .el-time-spinner__wrapper {
      &:nth-child(1) {
        width: 100%;
      }
      &:nth-child(2) {
        display: none;
      }
    }
  }
}
</style>
