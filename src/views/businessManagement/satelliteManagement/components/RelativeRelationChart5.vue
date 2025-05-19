<template>
  <div class="relative-relation-chart5" ref="chartContainer"></div>
</template>
<script>
import * as echarts from 'echarts'

let vm
export default {
  props: {
    chart5Data: {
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
    chart5Data: {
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
          text: '相对相位',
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
              const satellite = vm.chart5Data.find(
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
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed',
            },
          },
          // 添加左右内边距
          boundaryGap: true,
        },
        xAxis: {
          name: '卫星',
          type: 'category',
          data: this.chart5Data.map((item) => item.sat),
          axisLine: {
            show: true,
          },
          axisLabel: {
            rotate: 60,
            interval: 0,
          },
        },
        series: this.chart5Data.map((item) => {
          // 为每个卫星创建一个单独的系列
          const seriesConfig = {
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
              show: item.key1 !== 0,
              position: item.key2 >= 0 ? 'top' : 'bottom',
              formatter: item.key1.toFixed(3) + '°',
              fontSize: 10,
            },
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
.relative-relation-chart5 {
  width: 95%;
  height: 100%;
  background-color: #fff;
}
</style>
