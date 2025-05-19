<template>
  <div class="relative-relation-chart1" ref="chartContainer"></div>
</template>
<script>
import * as echarts from 'echarts'

export default {
  props: {
    chart1Data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      chart: null,
      rightLegendPageIndex: 0, // 右侧图例当前页码
      rightLegendPageSize: 12, // 每页显示的图例数量
    }
  },
  watch: {
    chart1Data: {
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

      const legendData = []
      const seriesData = []

      // 创建图表数据
      for (let i = 0; i < this.chart1Data.length; i++) {
        const item = this.chart1Data[i]
        const pointName = item.sat
        const theta = item.key2 // 使用传入的数据中的value作为角度值
        const r = item.key1

        legendData.push(pointName)

        // 1. 连线系列
        seriesData.push({
          name: pointName,
          type: 'line',
          coordinateSystem: 'polar',
          data: [
            [0, theta],
            [r, theta],
          ],
          symbol: 'none',
          lineStyle: {
            width: 3,
          },
          z: 1,
        })

        // 2. 端点符号系列
        seriesData.push({
          name: pointName,
          type: 'scatter',
          coordinateSystem: 'polar',
          data: [[r, theta]],
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: 'auto',
            borderWidth: 2,
            borderColor: '#fff',
          },
          z: 2,
        })
      }

      // 根据图例数量决定图例位置
      const legendPosition = this.getLegendPosition(legendData.length)

      const option = {
        title: {
          text: '平半长轴',
          left: 'center',
          top: 10,
        },
        grid: {
          top: 60,
          bottom: 60,
        },
        legend: legendPosition,
        polar: {
          center: ['50%', '50%'],
          radius: '70%',
        },
        tooltip: {
          trigger: 'item',
          formatter: function (params) {
            // 数据点位于params.data中
            let r, theta

            // 区分线和点的数据格式
            if (params.componentSubType === 'line') {
              // 对于线，使用第二个点的数据（即终点）
              if (params.dataIndex === 1 || params.data[0] > 0) {
                r = params.data[0]
                theta = params.data[1]
              } else {
                // 对于起点，我们不显示tooltip
                return ''
              }
            } else {
              // 对于散点
              r = params.data[0]
              theta = params.data[1]
            }

            // 使用科学计数法或单位缩写处理大数字
            const formattedR = r > 1000 ? (r / 1000).toFixed(2) + 'k' : r.toFixed(2)
            return `${params.seriesName}<br/>R: ${formattedR}<br/>θ: ${theta.toFixed(2)}°`
          },
        },
        angleAxis: {
          type: 'value',
          startAngle: 0,
          min: 0,
          max: 360,
          axisLabel: {
            formatter: '{value}°',
          },
        },
        radiusAxis: {
          axisLabel: {
            rotate: 45, // 将标签旋转45度
            formatter: function (value) {
              // 将大数值转换为k单位显示
              if (value > 1000) {
                return (value / 1000).toFixed(1) + 'k'
              }
              return value
            },
          },
        },
        series: seriesData,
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
    // 新增方法：根据图例数量决定图例位置
    getLegendPosition(legendCount) {
      // 左侧最多能容纳的图例数量，可以根据实际情况调整
      const leftMaxLegendCount = 12

      if (legendCount <= leftMaxLegendCount) {
        // 图例数量较少，放在左侧
        return {
          data: this.chart1Data.slice(0, legendCount).map((item) => item.sat),
          left: 0,
          top: 'middle',
          orient: 'vertical',
        }
      } else {
        // 图例数量较多，需要放在左右两侧
        const rightLegendTotal = this.chart1Data.slice(leftMaxLegendCount).length
        const startIndex =
          leftMaxLegendCount + this.rightLegendPageIndex * this.rightLegendPageSize
        const endIndex = Math.min(
          startIndex + this.rightLegendPageSize,
          this.chart1Data.length
        )

        const result = [
          // 左侧图例
          {
            data: this.chart1Data.slice(0, leftMaxLegendCount).map((item) => item.sat),
            left: 0,
            top: 'middle',
            orient: 'vertical',
          },
          // 右侧图例
          {
            data: this.chart1Data.slice(startIndex, endIndex).map((item) => item.sat),
            right: 0,
            top: 'middle',
            orient: 'vertical',
          },
        ]

        // 添加翻页按钮（如果右侧图例超过一页）
        if (rightLegendTotal > this.rightLegendPageSize) {
          // 添加翻页控制按钮
          this.$nextTick(() => {
            this.addPaginationButtons(rightLegendTotal)
          })
        }

        return result
      }
    },

    // 添加翻页按钮方法
    addPaginationButtons(rightLegendTotal) {
      // 移除可能已存在的翻页按钮
      const existingButtons = document.querySelectorAll('.legend-pagination-btn')
      existingButtons.forEach((btn) => btn.remove())

      const totalPages = Math.ceil(rightLegendTotal / this.rightLegendPageSize)

      // 创建翻页控制容器
      const paginationContainer = document.createElement('div')
      paginationContainer.className = 'legend-pagination-container'
      paginationContainer.style.cssText =
        'position:absolute; right:0; bottom:10px; display:flex; align-items:center; justify-content:center; width:80px; z-index:100;'

      // 创建上一页按钮
      const prevBtn = document.createElement('div')
      prevBtn.className = 'legend-pagination-btn prev-btn'
      prevBtn.innerHTML = '◀'
      prevBtn.style.cssText = 'cursor:pointer; margin:0 5px; font-size:14px;'
      prevBtn.onclick = () => {
        if (this.rightLegendPageIndex > 0) {
          this.rightLegendPageIndex--
          this.initChart()
        }
      }

      // 创建页码信息
      const pageInfo = document.createElement('div')
      pageInfo.className = 'legend-pagination-btn page-info'
      pageInfo.innerHTML = `${this.rightLegendPageIndex + 1}/${totalPages}`
      pageInfo.style.cssText = 'margin:0 5px; font-size:12px;'

      // 创建下一页按钮
      const nextBtn = document.createElement('div')
      nextBtn.className = 'legend-pagination-btn next-btn'
      nextBtn.innerHTML = '▶'
      nextBtn.style.cssText = 'cursor:pointer; margin:0 5px; font-size:14px;'
      nextBtn.onclick = () => {
        if (this.rightLegendPageIndex < totalPages - 1) {
          this.rightLegendPageIndex++
          this.initChart()
        }
      }

      // 添加按钮到容器
      paginationContainer.appendChild(prevBtn)
      paginationContainer.appendChild(pageInfo)
      paginationContainer.appendChild(nextBtn)

      // 添加容器到图表容器
      this.$refs.chartContainer.appendChild(paginationContainer)

      // 如果是第一页，禁用上一页按钮
      if (this.rightLegendPageIndex === 0) {
        prevBtn.style.opacity = '0.5'
        prevBtn.style.cursor = 'default'
      }

      // 如果是最后一页，禁用下一页按钮
      if (this.rightLegendPageIndex === totalPages - 1) {
        nextBtn.style.opacity = '0.5'
        nextBtn.style.cursor = 'default'
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.relative-relation-chart1 {
  width: 95%;
  height: 100%;
  background-color: #fff;
}
</style>
