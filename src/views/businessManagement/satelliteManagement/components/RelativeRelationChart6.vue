<template>
  <div class="relative-relation-chart6" ref="chartContainer"></div>
</template>
<script>
import * as echarts from 'echarts'

export default {
  props: {
    chart6Data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      chart: null,
    }
  },
  watch: {
    chart6Data: {
      handler() {
        this.$nextTick(() => {
          this.initChart()
        })
      },
      deep: true,
    },
  },
  mounted() {
    this.initChart()
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    initChart() {
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.chartContainer)
      } else {
        this.chart.dispose()
        this.chart = echarts.init(this.$refs.chartContainer)
      }

      const option = {
        title: {
          text: '降交点地方时',
          left: 'center',
          top: 10,
        },
        grid: {
          top: 60,
          bottom: 100,
        },
        tooltip: {
          formatter: function (params) {
            // 获取卫星名称和时间值
            const satName = params.seriesName || ''
            const time = params.data ? params.data[1] : ''
            return satName + '<br/>时间: ' + time
          },
        },
        xAxis: {
          name: '卫星',
          type: 'category',
          data: this.chart6Data.map((item) => item.sat),
          axisLine: {
            show: true,
          },
          axisLabel: {
            rotate: 60,
            interval: 0,
          },
        },
        yAxis: {
          type: 'category',
          name: '时间',
          data: this.generateTimeAxis(),
          // 添加黑色实线
          axisLine: {
            show: true,
          },
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed',
            },
          },
          // 添加上下内边距
          boundaryGap: true,
          // 设置y轴上下两侧的空白区域
          axisLabel: {
            margin: 15,
          },
        },
        series: this.chart6Data.map((item) => {
          return {
            name: item.sat,
            type: 'scatter',
            symbolSize: 10, // 实心点大小
            symbol: item.key2 > 0 ? 'triangle' : item.key2 < 0 ? 'triangle' : 'circle',
            symbolRotate: item.key2 > 0 ? 0 : item.key2 < 0 ? 180 : 0, // 上箭头或下箭头
            itemStyle: {
              color: item.key2 > 0 ? '#ee6666' : item.key2 < 0 ? '#43b682' : '#5470c6',
            },
            data: [[item.sat, item.key1]],
            label: {
              show: true,
              position: item.key2 >= 0 ? 'top' : 'bottom',
              formatter: item.key1,
              fontSize: 10,
            },
          }
        }),
      }

      this.chart.setOption(option)

      // 响应窗口大小变化
      window.addEventListener('resize', this.resizeChart)
    },

    // 生成时间轴数据
    generateTimeAxis() {
      // 从chart6Data中提取所有不同的时间点
      const timePoints = this.chart6Data.map((item) => item.key1)
      // 去重并排序
      const uniqueTimePoints = [...new Set(timePoints)].sort((a, b) => {
        const [aHour, aMin] = a.split(':').map(Number)
        const [bHour, bMin] = b.split(':').map(Number)
        return aHour * 60 + aMin - (bHour * 60 + bMin)
      })

      // 添加适当的空白填充
      return ['', ...uniqueTimePoints, '']
    },

    resizeChart() {
      if (this.chart) {
        this.chart.resize()
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.relative-relation-chart6 {
  width: 95%;
  height: 100%;
  background-color: #fff;
}
</style>
