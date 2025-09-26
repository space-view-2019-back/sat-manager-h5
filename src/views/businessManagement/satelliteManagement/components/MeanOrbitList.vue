<template>
  <el-dialog
    title="平根轨道列表"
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
        <span class="put-title">时间范围：</span>
        <el-date-picker
          popper-class="date-picker-popper-no-minutes"
          v-model="dateRange"
          type="datetimerange"
          :picker-options="pickerOptions"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd HH"
          format="yyyy-MM-dd HH:00"
          align="left"
          :clearable="false"
        >
        </el-date-picker>
      </div>
      <div class="put-item">
        <span class="put-title">坐标系：</span>
        <el-radio v-model="coordinateSystem" disabled label="J2000" size="medium"
          >J2000</el-radio
        >
        <el-radio v-model="coordinateSystem" label="TOD" size="medium">TOD</el-radio>
      </div>
      <div class="condition-bar-right">
        <div class="put-item">
          <span class="put-title">定时刷新（5分钟刷新一次）：</span>
          <el-checkbox
            v-model="regularRefresh"
            size="medium"
            @change="handleRegularRefresh"
            >定时刷新</el-checkbox
          >
        </div>
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          @click="exportTLE"
          :disabled="meanOrbitList.length === 0"
          >导 出</el-button
        >
        <el-button
          type="primary"
          icon="el-icon-search"
          @click="handleQuery"
          :loading="loading"
          >查 询</el-button
        >
      </div>
    </div>
    <div class="dialog__body-orbit-container">
      <vxe-table
        ref="satelliteTable"
        show-overflow
        :height="tableHeight"
        :loading="loading"
        :data="meanOrbitList"
        :row-config="{ height: 48, isHover: true }"
        stripe
        align="center"
      >
        <vxe-column type="seq" fixed="left" title="序号" width="80"></vxe-column>
        <vxe-column
          title="卫星名称"
          field="satelliteName"
          fixed="left"
          min-width="120"
          :filters="satelliteNameOptions"
          :filter-method="filterSatelliteNameMethod"
          :filter-recover-method="filterSatelliteNameRecoverMethod"
        >
          <template #filter="{ $panel, column }">
            <template v-for="(option, index) in column.filters">
              <input
                class="my-input"
                type="type"
                :key="index"
                v-model="option.data"
                @input="$panel.changeOption($event, !!option.data, option)"
                @keyup.enter="$panel.confirmFilter()"
                placeholder="输入卫星名称"
              />
            </template>
          </template>
        </vxe-column>
        <vxe-column field="tleTime" title="TLE更新时间" min-width="160"></vxe-column>
        <vxe-column field="extHours" title="外推时长(h)" width="120"></vxe-column>
        <vxe-column field="localTimeDn" title="降交点地方时" min-width="80"></vxe-column>
        <vxe-column
          field="epochTime"
          title="轨道历元(北京时)"
          min-width="160"
        ></vxe-column>
        <vxe-column
          field="semiMajorAxis"
          title="平半长轴(km)"
          min-width="120"
        ></vxe-column>
        <vxe-column field="eccentricity" title="平偏心率" min-width="90"></vxe-column>
        <vxe-column
          field="inclination"
          title="平轨道倾角(deg)"
          min-width="100"
        ></vxe-column>
        <vxe-column field="raan" title="平升交点赤经(deg)" min-width="110"></vxe-column>
        <vxe-column
          field="argOfPerigee"
          title="平近地点辐角(deg)"
          min-width="110"
        ></vxe-column>
        <vxe-column
          field="meanAnomaly"
          title="平近点角(deg)"
          min-width="120"
        ></vxe-column>
        <vxe-column
          field="argOfLatitude"
          title="平纬度辐角(deg)"
          min-width="100"
        ></vxe-column>
        <vxe-column
          field="nodalPeriod"
          title="平交点周期(sec)"
          min-width="100"
        ></vxe-column>
        <vxe-column
          field="apogeeTime"
          title="远地点时刻(北京时)"
          min-width="160"
        ></vxe-column>
        <vxe-column
          field="perigeeHeight"
          title="近地点高度(km)"
          min-width="100"
        ></vxe-column>
        <vxe-column
          field="apogeeHeight"
          title="远地点高度(km)"
          min-width="100"
        ></vxe-column>
        <vxe-column
          field="raanDriftRate"
          title="升交点赤经漂移率(deg/天)"
          min-width="140"
        ></vxe-column>
        <vxe-column
          field="argLatDriftRate"
          title="纬度辐角变率(deg/s)"
          min-width="110"
        ></vxe-column>
        <vxe-column
          field="relativeArgLat"
          title="相对相位偏差 (deg)"
          min-width="110"
        ></vxe-column>
        <vxe-column
          field="relativeRaan"
          title="相对RAAN偏差 (deg)"
          min-width="120"
        ></vxe-column>
        <vxe-column title="是否超差" field="outOfBoundsLabel" min-width="80"></vxe-column>
        <vxe-column field="createAt" title="创建时间" min-width="160"></vxe-column>
        <vxe-column field="updateAt" title="更新时间" min-width="160"></vxe-column>
      </vxe-table>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="dialogVisible = false">关 闭</el-button>
    </span>
  </el-dialog>
</template>
<script>
import OrbitModel from 'api/sat-space-dynamics/OrbitModel'

export default {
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
      regularRefresh: false,
      coordinateSystem: 'TOD',
      satelliteIds: [],
      pickerOptions: {
        shortcuts: [
          {
            text: '1天',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24)
              picker.$emit('pick', [start, end])
            },
          },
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
      tableHeight: 0,
      loading: false,
      meanOrbitList: [],
      timer: null, // 定时器
      satelliteNameOptions: [{ data: '' }],
    }
  },
  methods: {
    filterSatelliteNameRecoverMethod({ option }) {
      option.data = ''
    },
    filterSatelliteNameMethod({ option, row }) {
      return row.satelliteName?.toLowerCase().includes(option.data.toLowerCase())
    },
    resetDateRange() {
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 15)
      const end = new Date()
      this.dateRange = [
        this.$dateUtil.format(start, 'yyyy-MM-dd HH'),
        this.$dateUtil.format(end, 'yyyy-MM-dd HH'),
      ]
    },
    handleClose(done) {
      this.clearRefreshTimer()
      this.regularRefresh = false
      done()
    },
    openDialog() {
      this.resetDateRange()
      this.dialogVisible = true
      this.meanOrbitList = []
      // 在对话框显示后获取容器高度
      this.$nextTick(() => {
        const tleContainer = document.querySelector('.dialog__body-orbit-container')
        if (tleContainer) {
          this.tableHeight = tleContainer.clientHeight
        }
      })
    },
    async handleQuery() {
      if (!this.satelliteIds.length) {
        this.$message.error('请选择卫星')
        this.meanOrbitList = []
        return
      }
      if (!this.dateRange || this.dateRange.length !== 2) {
        this.$message.error('请选择时间范围')
        this.meanOrbitList = []
        return
      }
      this.loading = true
      const satelliteIdList = this.satelliteIds.map((e) => e[e.length - 1])
      const startTime = this.dateRange[0] + ':00:00'
      const endTime = this.dateRange[1] + ':00:00'
      const { data } = await OrbitModel.meanOrbitList(satelliteIdList, startTime, endTime)
      if (data.status) {
        this.$message.success('查询成功')
        this.meanOrbitList = data.info.map((e) => ({
          ...e,
          outOfBoundsLabel: e.outOfBounds ? '是' : '否',
        }))
      }
      this.loading = false
    },
    exportTLE() {
      this.$refs.satelliteTable.exportData()
    },
    // 创建定时刷新定时器
    createRefreshTimer() {
      this.$message.success('定时刷新功能已开启')
      this.clearRefreshTimer()
      this.timer = setInterval(() => {
        this.handleQuery()
      }, 5 * 60 * 1000) // 5分钟刷新一次
    },
    // 清除定时刷新定时器
    clearRefreshTimer() {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
        this.$message.success('定时刷新功能已关闭')
      }
    },
    handleRegularRefresh() {
      if (this.regularRefresh) {
        this.createRefreshTimer()
      } else {
        this.clearRefreshTimer()
      }
    },
  },
  beforeDestroy() {
    this.clearRefreshTimer()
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
    .dialog__body-orbit-container {
      height: calc(100% - 48px);
      overflow-y: auto;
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
