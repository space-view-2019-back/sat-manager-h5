<template>
  <el-dialog
    title="平根轨道图表"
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
          popper-class="date-picker-popper-no-minutes"
          v-model="dateRange"
          type="datetimerange"
          :picker-options="pickerOptions"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd HH"
          format="yyyy-MM-dd HH"
          align="left"
          @change="handleDateChange"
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
    </div>
    <div class="dialog__body-chart-container">
      <div class="chart-container" ref="chartDom" v-loading="loading"></div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="dialogVisible = false">关 闭</el-button>
    </span>
  </el-dialog>
</template>
<script>
import OrbitModel from 'api/sat-space-dynamics/OrbitModel'
import * as echarts from 'echarts'

export default {
  data() {
    return {
      dialogVisible: false,
      coordinateSystem: 'TOD',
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
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30 * 3)
              picker.$emit('pick', [start, end])
            },
          },
          {
            text: '最近六个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30 * 6)
              picker.$emit('pick', [start, end])
            },
          },
          {
            text: '最近一年',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 365)
              picker.$emit('pick', [start, end])
            },
          },
        ],
      },
      dateRange: [], // 默认最近15天
      satelliteId: '',
      loading: false,
      chartData: {},
      chart: null,
      paramNames: {
        inclination: '倾角(°)',
        argOfPerigee: '近地点幅角(°)',
        sma: '半长轴(km)',
        eccentricity: '偏心率',
        raan: '升交点赤经(°)',
      },
      colors: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'],
    }
  },
  methods: {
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
      done()
    },
    async openDialog(id) {
      this.resetDateRange()
      this.dialogVisible = true
      this.satelliteId = id
      await this.getMeanOrbitChart()
    },
    async handleDateChange() {
      await this.getMeanOrbitChart()
    },
    async getMeanOrbitChart() {
      if (!this.satelliteId) {
        this.$message.error('缺少卫星ID')
        this.chartData = {}
        this.chart.dispose()
        this.chart = null
        return
      }
      if (!this.dateRange || this.dateRange.length !== 2) {
        this.$message.error('请选择时间范围')
        this.chartData = {}
        this.chart.dispose()
        this.chart = null
        return
      }
      this.loading = true
      const startTime = this.dateRange[0] + ':00:00'
      const endTime = this.dateRange[1] + ':00:00'
      const { data } = await OrbitModel.meanOrbitChart(
        this.satelliteId,
        startTime,
        endTime
      )
      if (data.status) {
        this.chartData = data.info
        this.initChart()
      }
      this.loading = false
    },
    initChart() {
      if (!this.chartData || Object.keys(this.chartData).length === 0) {
        return
      }

      // 如果已经有图表实例则销毁
      if (this.chart) {
        this.chart.dispose()
      }

      // 初始化图表
      const chartDom = this.$refs.chartDom
      this.chart = echarts.init(chartDom)

      // 准备数据
      const series = []
      const legendData = []
      const yAxis = []

      // 创建多个Y轴
      Object.keys(this.paramNames).forEach((key, index) => {
        if (this.chartData[key] && this.chartData[key].length > 0) {
          const data = this.chartData[key].map((item) => {
            return [item[0], item[1]]
          })

          // 添加系列
          series.push({
            name: this.paramNames[key],
            type: 'line',
            yAxisIndex: index, // 对应的Y轴索引
            data: data,
            symbol: 'circle',
            symbolSize: 6,
            itemStyle: {
              color: this.colors[index],
            },
            lineStyle: {
              width: 2,
            },
          })

          // 为每个参数创建Y轴
          yAxis.push({
            name: this.paramNames[key],
            nameLocation: 'middle',
            nameGap: 40,
            nameRotate: 90, // 名称旋转90度
            type: 'value',
            position: index % 2 === 0 ? 'left' : 'right', // 左右交替放置
            offset: Math.floor(index / 2) * 60, // 错开放置
            axisLine: {
              lineStyle: {
                color: this.colors[index],
              },
            },
            axisLabel: {
              formatter: '{value}',
              color: this.colors[index],
            },
            splitLine: {
              lineStyle: {
                type: 'dashed',
                color: 'rgba(0,0,0,0.05)',
              },
            },
          })

          legendData.push(this.paramNames[key])
        }
      })

      // 配置选项
      const option = {
        title: {
          text: '平根轨道参数变化图',
          left: 'center',
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
          },
          formatter: function (params) {
            let result = params[0].axisValueLabel + '<br/>'
            params.forEach((param) => {
              result +=
                param.marker + ' ' + param.seriesName + ': ' + param.value[1] + '<br/>'
            })
            return result
          },
        },
        legend: {
          data: legendData,
          top: 30,
        },
        grid: {
          left: '6%',
          right: '6%',
          bottom: '3%',
          top: '80px',
          containLabel: true,
        },
        toolbox: {
          feature: {
            saveAsImage: {
              title: '保存为图片',
            },
            dataZoom: {
              yAxisIndex: 'none',
            },
            restore: {},
          },
        },
        xAxis: {
          type: 'time',
          boundaryGap: false,
          axisLabel: {
            formatter: (value) => {
              const date = new Date(value)
              return `${date.getFullYear()}-${(date.getMonth() + 1)
                .toString()
                .padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date
                .getHours()
                .toString()
                .padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
            },
          },
        },
        yAxis: yAxis,
        dataZoom: [
          {
            type: 'inside',
            start: 0,
            end: 100,
          },
          {
            start: 0,
            end: 100,
          },
        ],
        series: series,
      }

      // 设置图表选项
      this.chart.setOption(option)

      // 处理图例点击事件
      this.chart.on('legendselectchanged', (params) => {
        // 获取当前图表选项
        const option = this.chart.getOption()

        // 遍历所有被点击的图例
        for (const seriesName in params.selected) {
          // 找到对应的Y轴索引
          const yAxisIndex = option.series.findIndex((item) => item.name === seriesName)

          // 如果找到对应的系列和Y轴
          if (yAxisIndex >= 0 && yAxisIndex < option.yAxis.length) {
            // 根据图例的显示/隐藏状态来设置Y轴名称
            // 如果图例被隐藏，则将对应的Y轴名称设为空字符串
            option.yAxis[yAxisIndex].name = params.selected[seriesName] ? seriesName : ''
          }
        }

        // 应用更新后的选项
        this.chart.setOption(option)
      })

      // 窗口大小变化时调整图表大小
      window.addEventListener('resize', this.resizeChart)
      // 对话框显示时调整图表大小
      this.$nextTick(() => {
        this.resizeChart()
      })
    },
    resizeChart() {
      if (this.chart) {
        this.chart.resize()
      }
    },
  },
  beforeDestroy() {
    // 组件销毁前移除事件监听
    window.removeEventListener('resize', this.resizeChart)
    // 销毁图表实例
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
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
    .dialog__body-chart-container {
      height: calc(100% - 48px);
      padding: 16px;
      overflow-y: auto;
      .chart-container {
        width: 100%;
        height: 100%;
      }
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
