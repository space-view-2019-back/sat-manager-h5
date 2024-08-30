<template>
  <div style="background-color: white;width: 100%">
    <div style="margin-left: 10px;margin-top: 10px">
      <span style="font-size: 20px;font-weight: bold">算法预测卫星位置（m）</span>
      <span
        style="font-size: 12px;color: grey;letter-spacing: 1px">算法预测的从【t0，t0+预测时长】的卫星X/Y/Z轴位置(m)</span>
    </div>
    <div ref="echartsRef" style="width: 100%; height: 500px"></div>
  </div>
</template>

<script>
// 导入 ECharts 主模块
import * as echarts from 'echarts'

let chartInstance = null
export default {
  name: 'PredictPositionStateChart',
  data () {
    return {}
  },
  mounted () {
    this.initChart()
    this.$EventBus.$on('updatePredictPositionStateChart', (SatelliteStates) => {
      this.updateChart(SatelliteStates)
    })
  },
  methods: {
    initChart () {
      const dom = this.$refs.echartsRef
      chartInstance = echarts.init(dom)
    },
    updateChart (predictSatelliteStates) {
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
            'Kalman X轴位置',
            'Kalman Y轴位置',
            'Kalman Z轴位置',
            'TLE X轴位置',
            'TLE Y轴位置',
            'TLE Z轴位置'
          ]
        },
        xAxis: {
          type: 'category',
          data: predictSatelliteStates.map((data) => data.time)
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
        series: this.createSeries(predictSatelliteStates)
      }

      chartInstance.setOption(option, true)
    },
    createSeries (SatelliteStates) {
      const seriesNames = [
        { type: 'kalman', key: 'x', name: 'Kalman X轴位置' },
        { type: 'kalman', key: 'y', name: 'Kalman Y轴位置' },
        { type: 'kalman', key: 'z', name: 'Kalman Z轴位置' },
        { type: 'tle', key: 'x', name: 'TLE X轴位置' },
        { type: 'tle', key: 'y', name: 'TLE Y轴位置' },
        { type: 'tle', key: 'z', name: 'TLE Z轴位置' }
      ]
      return seriesNames.map((series) => ({
        name: series.name,
        type: 'line',
        sampling: 'lttb',
        data: SatelliteStates.map((data) => {
          if (series.type === 'kalman') {
            const value = {
              value: [data.time, data.kalmanSatelliteState[series.key]],
              itemStyle: {}
            }
            return value
          } else if (series.type === 'tle') {
            const value = {
              value: [data.time, data.tleSatelliteState[series.key]],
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
    this.$EventBus.$off('updatePredictPositionStateChart')
  }
}
</script>

<style scoped lang="scss"></style>
