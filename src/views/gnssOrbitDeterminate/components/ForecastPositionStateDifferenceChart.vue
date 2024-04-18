<template>
  <div style="background-color: white;width: 100%">
    <div style="margin-left: 10px;margin-top: 10px">
      <span style="font-size: 20px;font-weight: bold">算法预测卫星位置与实际GNSS数据差值（km）</span>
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
  name: 'ForecastPositionStateDifferenceChart',
  data () {
    return {}
  },
  mounted () {
    this.initChart()
    this.$EventBus.$on('updateForecastPositionStateDifferenceChart', (stateVectorsDifferenceList) => {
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
            'Sofa X轴位置差值',
            'Sofa Y轴位置差值',
            'Sofa Z轴位置差值',
            'Sofa 三轴位置差值',
            'TLE X轴位置差值',
            'TLE Y轴位置差值',
            'TLE Z轴位置差值',
            'TLE 三轴位置差值'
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
        { type: 'sofa', key: 'posX', name: 'Sofa X轴位置差值' },
        { type: 'sofa', key: 'posY', name: 'Sofa Y轴位置差值' },
        { type: 'sofa', key: 'posZ', name: 'Sofa Z轴位置差值' },
        { type: 'sofa', key: 'pos', name: 'Sofa 三轴位置差值' },
        { type: 'tle', key: 'posX', name: 'TLE X轴位置差值' },
        { type: 'tle', key: 'posY', name: 'TLE Y轴位置差值' },
        { type: 'tle', key: 'posZ', name: 'TLE Z轴位置差值' },
        { type: 'tle', key: 'pos', name: 'TLE 三轴位置差值' }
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
            GNSS X轴位置(km): ${gnssData.ix / 1000.0}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Y轴位置(km): ${gnssData.iy / 1000.0}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Z轴位置(km): ${gnssData.iz / 1000.0}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位状态: ${gnssData.valid}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位时间来源: ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}可用星数:
            ${gnssData.gnssDataSource === 0 ? gnssData.beidouAvailableSatellites : gnssData.gpsAvailableSatellites}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Sofa X轴位置(km): ${sofaStateVectorDifference.forecastStateVector.x / 1000.0}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Sofa Y轴位置(km): ${sofaStateVectorDifference.forecastStateVector.y / 1000.0}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Sofa Z轴位置(km): ${sofaStateVectorDifference.forecastStateVector.z / 1000.0}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE X轴位置(km): ${tleStateVectorDifference.forecastStateVector.x / 1000.0}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Y轴位置(km): ${tleStateVectorDifference.forecastStateVector.y / 1000.0}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Z轴位置(km): ${tleStateVectorDifference.forecastStateVector.z / 1000.0}<br/>
        </div>`
      return tooltipHtml
    }
  },
  beforeDestroy () {
    if (chartInstance) {
      chartInstance.dispose()
    }
    this.$EventBus.$off('updateForecastPositionStateDifferenceChart')
  }
}
</script>

<style scoped lang="scss"></style>
