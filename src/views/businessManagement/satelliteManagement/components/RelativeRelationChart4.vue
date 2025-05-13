<template>
  <div class="relative-relation-chart4" ref="chartContainer"></div>
</template>
<script>
import * as echarts from 'echarts'

let vm
export default {
  props: {
    chart4Data: {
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
    chart4Data: {
      handler() {
        this.$nextTick(() => {
          this.initChart()
        })
      },
      deep: true,
    },
  },
  created() {
    vm = this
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
          text: '相对升交点赤经',
          left: 'center',
          top: 10,
        },
        grid: {
          top: 60,
          bottom: 100,
        },
        tooltip: {
          formatter: function (params) {
            if (params.componentType === 'markLine') {
              const satellite = vm.chart4Data.find(
                (item) => item.sat === params.data.coord[0]
              )
              if (satellite) {
                return satellite.sat + '<br/>角度: ' + satellite.key1 + '°'
              }
              return ''
            }
            // 获取卫星名称和角度值
            const satName = params.seriesName || ''
            const angle = params.data ? Math.abs(params.data[1]) : 0
            return satName + '<br/>角度: ' + angle + '°'
          },
        },
        yAxis: {
          type: 'value',
          name: '角度(°)',
          axisLabel: {
            formatter: '{value}°',
            margin: 15,
          },
          // 添加黑色实线
          axisLine: {
            show: true,
          },
          // 添加左右内边距
          boundaryGap: true,

          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed',
            },
          },
        },
        xAxis: {
          name: '卫星',
          type: 'category',
          data: this.chart4Data.map((item) => item.sat),
          axisLine: {
            show: true,
          },
          axisLabel: {
            rotate: 60,
            interval: 0,
          },
        },
        series: this.chart4Data.map((item) => {
          // 为每个卫星创建一个单独的系列

          // 定义箭头线的方向和长度
          const lineLength = 0.3 // 箭头线长度
          const yStart = item.key1
          const yEnd = item.key2 > 0 ? yStart + lineLength : yStart - lineLength

          // 基本的系列配置
          const seriesConfig = {
            name: item.sat,
            type: 'scatter',
            symbolSize: 10, // 实心点大小
            itemStyle: {
              color: item.key2 > 0 ? '#5470c6' : item.key2 < 0 ? '#5470c6' : '#5470c6',
            },
            data: [[item.sat, item.key1]],
            label: {
              show: true,
              position: item.key2 > 0 ? 'bottom' : 'top',
              formatter: item.key1.toFixed(4) + '°',
              fontSize: 10,
            },
          }

          // 只有在key2不等于0时才添加箭头
          if (item.key2 !== 0) {
            seriesConfig.markLine = {
              symbol: ['circle', 'arrow'],
              symbolSize: [10, 12],
              lineStyle: {
                color: item.key2 > 0 ? '#5470c6' : '#ee6666',
                width: 2,
                type: 'solid', // 明确指定为实线
              },
              label: {
                show: false,
              },
              data: [[{ coord: [item.sat, yStart] }, { coord: [item.sat, yEnd] }]],
            }
          }

          return seriesConfig
        }),
      }

      this.chart.setOption(option)

      // 响应窗口大小变化
      window.addEventListener('resize', this.resizeChart)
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
.relative-relation-chart4 {
  width: 100%;
  height: 100%;
  background-color: #fff;
}
</style>
