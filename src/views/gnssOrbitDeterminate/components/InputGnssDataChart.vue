<template>
  <div style="background-color: white;width: 100%">
    <div style="margin-left: 10px;margin-top: 10px">
      <span style="font-size: 20px;font-weight: bold">定轨算法输入的GNSS数据</span>
      <span style="font-size: 12px;color: grey;letter-spacing: 1px">
        GNSS数据获取条件为：先查询最近的【CAN实时遥测】时间t，再查询【t-输入GNSS数据时长，t】之间的GNSS数据作为算法输入。注意：为了优化性能用了曲线抽稀算法，需要放大图表才能看到错误数据！
      </span>
    </div>
    <div ref="echartsRef" style="width: 100%; height: 500px"></div>
  </div>
</template>

<script>
// 导入 ECharts 主模块
import * as echarts from 'echarts'

let chartInstance = null
export default {
  name: 'InputGnssDataChart',
  data () {
    return {}
  },
  mounted () {
    this.initChart()
    this.$EventBus.$on('updateInputGnssDataChart', (gnssDataList) => {
      this.updateChart(gnssDataList)
    })
  },
  methods: {
    initChart () {
      const dom = this.$refs.echartsRef
      chartInstance = echarts.init(dom)
    },
    updateChart (gnssDataList) {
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
          formatter: (params) => {
            return this.echartsToolTipsFormatter(params, gnssDataList)
          },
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
          data: ['X轴位置', 'Y轴位置', 'Z轴位置', 'X轴速度', 'Y轴速度', 'Z轴速度']
        },
        xAxis: {
          type: 'category',
          data: gnssDataList.map((data) => data.gnssTime)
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
        series: this.createSeries(gnssDataList)
      }

      chartInstance.setOption(option, true)
    },
    createSeries (gnssDataList) {
      const seriesNames = [
        { key: 'positionX', name: 'X轴位置' },
        { key: 'positionY', name: 'Y轴位置' },
        { key: 'positionZ', name: 'Z轴位置' },
        { key: 'velocityX', name: 'X轴速度' },
        { key: 'velocityY', name: 'Y轴速度' },
        { key: 'velocityZ', name: 'Z轴速度' }
      ]
      return seriesNames.map((series) => ({
        name: series.name,
        type: 'line',
        data: gnssDataList.map((data) => {
          const value = {
            value: [data.gnssTime, data[series.key]],
            itemStyle: {}
          }
          if (!data.dataCompliantFlag) {
            value.itemStyle = { color: 'red' }
            value.symbol = 'circle'
            value.symbolSize = 10
          }
          return value
        })
      }))
    },
    echartsToolTipsFormatter (params, gnssDataList) {
      let tooltipHtml = 'GNSS时间(UTC8): ' + params[0].axisValueLabel + '<br/>'
      let dataPoint
      params.forEach((item) => {
        dataPoint = gnssDataList[item.dataIndex]
        tooltipHtml += `<div style="color: ${item.color}">${item.marker} ${item.seriesName}: ${item.value[1]}</div>`
      })

      const additionParams = [
        { name: '星上时间', field: 'satelliteTime' },
        { name: '绝对定位时间整秒', field: 'absolutePositioningSecond' },
        { name: 'D14：定位状态', field: 'positioningValid' },
        { name: 'D15：定位、时间来源', field: 'gnssDataSource' },
        { name: 'D11～D8：北斗可用星数', field: 'beidouAvailableSatellites' },
        { name: 'D7～D4：GPS可用星数', field: 'gpsAvailableSatellites' }
      ]

      additionParams.forEach((param) => {
        const color = dataPoint.dataCompliantFlag ? 'grey' : 'red'
        tooltipHtml += `<div style="color: ${color}">
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:${color};"></span>
          ${param.name}: ${dataPoint[param.field]}<br/>
          </div>`
      })

      if (!dataPoint.dataCompliantFlag) {
        tooltipHtml += `<div style="color: red;">不合规原因: ${dataPoint.nonComplianceReason}</div>`
      }
      return tooltipHtml
    }
  },
  beforeDestroy () {
    if (chartInstance) {
      chartInstance.dispose()
    }
    this.$EventBus.$off('updateInputGnssDataChart')
  }
}
</script>

<style scoped lang="scss"></style>
