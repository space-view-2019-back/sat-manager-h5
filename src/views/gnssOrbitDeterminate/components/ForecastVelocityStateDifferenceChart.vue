<template>
  <div style="background-color: white;width: 100%">
    <div style="margin-left: 10px;margin-top: 10px">
      <span style="font-size: 20px;font-weight: bold">算法预测卫星速度与实际GNSS数据差值（m/s）</span>
      <span style="font-size: 12px;color: grey;letter-spacing: 1px">
        与实际的GNSS数据进行对比，GNSS数据包含【定轨输入的GNSS数据】+【算法预测期间的GNSS数据(实时+CAN实时)】，用于回测算法与使用实际数据验证算法预测精度（若t0为历史时间则会有实际数据用于对比）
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
  name: 'ForecastVelocityStateDifferenceChart',
  data () {
    return {}
  },
  mounted () {
    this.initChart()
    this.$EventBus.$on('updateForecastVelocityStateDifferenceChart', (stateVectorsDifferenceList) => {
      this.updateChart(stateVectorsDifferenceList)
    })
  },
  methods: {
    initChart () {
      const dom = this.$refs.echartsRef
      chartInstance = echarts.init(dom)
    },
    updateChart (stateVectorsDifferenceList) {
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
            return this.echartsToolTipsFormatter(params, stateVectorsDifferenceList)
          },
          extraCssText: 'max-height:100%;overflow:auto',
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
            'Sofa X轴速度差值',
            'Sofa Y轴速度差值',
            'Sofa Z轴速度差值',
            'Sofa 三轴速度差值',
            'TLE X轴速度差值',
            'TLE Y轴速度差值',
            'TLE Z轴速度差值',
            'TLE 三轴速度差值'
          ]
        },
        xAxis: {
          type: 'category',
          data: stateVectorsDifferenceList.map((data) => data.time)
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
        series: this.createSeries(stateVectorsDifferenceList)
      }

      chartInstance.setOption(option, true)
    },
    createSeries (stateVectorsDifferenceList) {
      const seriesNames = [
        { type: 'sofa', key: 'velX', name: 'Sofa X轴速度差值' },
        { type: 'sofa', key: 'velY', name: 'Sofa Y轴速度差值' },
        { type: 'sofa', key: 'velZ', name: 'Sofa Z轴速度差值' },
        { type: 'sofa', key: 'vel', name: 'Sofa 三轴速度差值' },
        { type: 'tle', key: 'velX', name: 'TLE X轴速度差值' },
        { type: 'tle', key: 'velY', name: 'TLE Y轴速度差值' },
        { type: 'tle', key: 'velZ', name: 'TLE Z轴速度差值' },
        { type: 'tle', key: 'vel', name: 'TLE 三轴速度差值' }
      ]
      return seriesNames.map((series) => ({
        name: series.name,
        type: 'line',
        sampling: 'lttb',
        data: stateVectorsDifferenceList.map((data) => {
          if (series.type === 'sofa') {
            const value = {
              value: [data.time, data.sofaStateVectorDifference[series.key]],
              itemStyle: {}
            }
            return value
          } else if (series.type === 'tle') {
            const value = {
              value: [data.time, data.tleStateVectorDifference[series.key]],
              itemStyle: {}
            }
            return value
          }
        })
      }))
    },
    echartsToolTipsFormatter (params, stateVectorsDifferenceList) {
      let tooltipHtml = 'GNSS时间(UTC8): ' + params[0].axisValueLabel + '<br/>'
      let dataIndex
      params.forEach((item) => {
        dataIndex = item.dataIndex
        tooltipHtml += `<div style="color: ${item.color}">${item.marker} ${item.seriesName}: ${item.value[1]}</div>`
      })

      let stateVectorsDifference = stateVectorsDifferenceList[dataIndex]
      // Gnss数据
      let sofaStateVectorDifference = stateVectorsDifference.sofaStateVectorDifference
      let tleStateVectorDifference = stateVectorsDifference.tleStateVectorDifference
      let gnssData = sofaStateVectorDifference.gnssData
      tooltipHtml += `<div style="grey">
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS X轴速度: ${gnssData.ivx}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Y轴速度: ${gnssData.ivy}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Z轴速度: ${gnssData.ivz}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位状态: ${gnssData.valid}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位时间来源: ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}可用星数:
            ${gnssData.gnssDataSource === 0 ? gnssData.beidouAvailableSatellites : gnssData.gpsAvailableSatellites}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Sofa X轴速度: ${sofaStateVectorDifference.forecastStateVector.xDot}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Sofa Y轴速度: ${sofaStateVectorDifference.forecastStateVector.yDot}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Sofa Z轴速度: ${sofaStateVectorDifference.forecastStateVector.zDot}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE X轴速度: ${tleStateVectorDifference.forecastStateVector.xDot}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Y轴速度: ${tleStateVectorDifference.forecastStateVector.yDot}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Z轴速度: ${tleStateVectorDifference.forecastStateVector.zDot}<br/>
        </div>`
      return tooltipHtml
    }
  },
  beforeDestroy () {
    if (chartInstance) {
      chartInstance.dispose()
    }
    this.$EventBus.$off('updateForecastVelocityStateDifferenceChart')
  }
}
</script>

<style scoped lang="scss"></style>
