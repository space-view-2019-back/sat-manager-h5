<template>
  <div class="relative-relation-chart6" ref="chartContainer"></div>
</template>
<script>
import * as echarts from 'echarts'

let vm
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
            if (params.componentType === 'markLine') {
              const satellite = vm.chart6Data.find(
                (item) => item.sat === params.data.coord[0]
              )
              if (satellite) {
                return satellite.sat + '<br/>时间: ' + satellite.key1
              }
              return ''
            }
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
          // 基本的系列配置
          const seriesConfig = {
            name: item.sat,
            type: 'scatter',
            symbolSize: 10, // 实心点大小
            itemStyle: {
              color: '#5470c6',
            },
            data: [[item.sat, item.key1]],
            label: {
              show: true,
              position: item.key2 > 0 ? 'bottom' : 'top',
              formatter: item.key1,
              fontSize: 12,
            },
          }

          // 只有在key2不为空时才添加箭头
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
              data: [
                [
                  { coord: [item.sat, item.key1] },
                  {
                    coord: [
                      item.sat,
                      this.generateTimeAxis()[
                        // 调整索引计算，考虑添加的空白填充项
                        Math.max(
                          1,
                          Math.min(
                            this.generateTimeAxis().length - 1,
                            // +1是因为我们在时间轴前面添加了一个空字符串
                            this.generateTimeAxis().indexOf(item.key1) +
                              (item.key2 < 0 ? -2 : 2) // 增加箭头长度，从±1改为±3
                          )
                        )
                      ],
                    ],
                  },
                ],
              ],
            }
          }

          return seriesConfig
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

      // 确保时间轴有足够的显示空间
      // 在首尾添加空字符串作为填充，为箭头留出显示空间
      return ['', '', ...uniqueTimePoints, '', '']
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
  width: 100%;
  height: 100%;
  background-color: #fff;
}
</style>
