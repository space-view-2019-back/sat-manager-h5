<template>
  <div class="relative-relation-chart2" ref="chartContainer"></div>
</template>
<script>
import * as echarts from 'echarts'

export default {
  props: {
    chart2Data: {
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
    chart2Data: {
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

      const satName = []
      const data = []

      // 创建图表数据
      for (let i = 0; i < this.chart2Data.length; i++) {
        const item = this.chart2Data[i]
        satName.push(item.sat)
        data.push(item.key1)
      }

      const option = {
        title: {
          text: '平均轨道高度',
          left: 'center',
          top: 10,
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
          },
          formatter: function (params) {
            const data = params[0]
            return `${data.name}：${data.value.toFixed(3)} km`
          },
        },
        grid: {
          top: 60,
          bottom: 60,
          left: 150,
          right: 60,
        },
        yAxis: {
          type: 'category',
          name: '卫星',
          data: satName,
        },
        xAxis: {
          type: 'value',
          name: 'km',
          nameLocation: 'end',
          min: 100,
          nameTextStyle: {
            padding: [0, 0, 0, 5],
          },
          axisLine: {
            show: true,
          },
          axisLabel: {
            formatter: '{value} km',
          },
        },
        series: [
          {
            data: data,
            type: 'bar',
            barWidth: 5, // 设置柱子宽度固定为5
            label: {
              show: true, // 显示标签
              position: 'right', // 标签位置在柱子顶部
              formatter: function (params) {
                return params.value.toFixed(3) // 保留三位小数
              },
              fontSize: 10, // 标签字体大小
              color: '#333', // 标签颜色
            },
          },
        ],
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
.relative-relation-chart2 {
  width: 95%;
  height: 100%;
  background-color: #fff;
}
</style>
