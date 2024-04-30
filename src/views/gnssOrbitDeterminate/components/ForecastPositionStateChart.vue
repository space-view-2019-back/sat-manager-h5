<template>
  <div style="background-color: white;width: 100%">
    <div style="margin-left: 10px;margin-top: 10px">
      <span style="font-size: 20px;font-weight: bold">算法预测卫星位置（m）</span>
      <span style="font-size: 12px;color: grey;letter-spacing: 1px">算法预测的从【t0，t0+预测时长】的卫星X/Y/Z轴位置(m)</span>
    </div>
    <div ref="echartsRef" style="width: 100%; height: 500px"></div>
  </div>
</template>

<script>
// 导入 ECharts 主模块
import * as echarts from 'echarts'

let chartInstance = null
export default {
  name: 'ForecastPositionStateChart',
  data () {
    return {}
  },
  mounted () {
    this.initChart()
    this.$EventBus.$on('updateForecastPositionStateChart', (stateVectors) => {
      this.updateChart(stateVectors)
    })
  },
  methods: {
    initChart () {
      const dom = this.$refs.echartsRef
      chartInstance = echarts.init(dom)
    },
    updateChart (stateVectors) {
      const option = {
        grid: {
          left: 60,
          right: 30,
          bottom: 50,
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: {
              show: false
            }
          },
          enterable: true,
          formatter: this.echartsToolTipsFormatter,
          extraCssText: 'max-height:80%;overflow:auto',
          showDelay: 0
        },
        legend: {
          selector: [
            {
              type: 'all',
              // 可以是任意你喜欢的 title
              title: '全选'
            },
            {
              type: 'inverse',
              title: '反选'
            }
          ],
          data: [
            'Sofa X轴位置',
            'Sofa Y轴位置',
            'Sofa Z轴位置',
            'TLE X轴位置',
            'TLE Y轴位置',
            'TLE Z轴位置'
          ]
        },
        xAxis: {
          type: 'category',
          data: stateVectors.map((data) => data.time)
        },
        yAxis: {
          type: 'value'
        },
        dataZoom: [
          {
            type: 'slider',
            show: true
          },
          {
            type: 'inside'
          },
          {
            type: 'slider',
            show: true,
            yAxisIndex: 0,
            height: '76%',
            left: '15px'
          }
        ],
        series: this.createSeries(stateVectors)
      }

      chartInstance.setOption(option, true)
    },
    createSeries (stateVectors) {
      const seriesNames = [
        { type: 'sofa', key: 'x', name: 'Sofa X轴位置' },
        { type: 'sofa', key: 'y', name: 'Sofa Y轴位置' },
        { type: 'sofa', key: 'z', name: 'Sofa Z轴位置' },
        { type: 'tle', key: 'x', name: 'TLE X轴位置' },
        { type: 'tle', key: 'y', name: 'TLE Y轴位置' },
        { type: 'tle', key: 'z', name: 'TLE Z轴位置' }
      ]
      return seriesNames.map((series) => ({
        name: series.name,
        type: 'line',
        sampling: 'lttb',
        data: stateVectors.map((data) => {
          if (series.type === 'sofa') {
            const value = {
              value: [data.time, data.sofaStateVector[series.key]],
              itemStyle: {}
            }
            return value
          } else if (series.type === 'tle') {
            const value = {
              value: [data.time, data.tleStateVector[series.key]],
              itemStyle: {}
            }
            return value
          }
        })
      }))
    },
    echartsToolTipsFormatter (params) {
      let tooltipHtml = 'GNSS时间(UTC8): ' + params[0].axisValueLabel + '<br/>'
      params.forEach((item) => {
        tooltipHtml += `<div style="color: ${item.color}">${item.marker} ${item.seriesName}: ${item.value[1]}</div>`
      })
      return tooltipHtml
    }
  },
  beforeDestroy () {
    if (chartInstance) {
      chartInstance.dispose()
    }
    this.$EventBus.$off('updateForecastPositionStateChart')
  }
}
</script>

<style scoped lang="scss"></style>
