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
  name: 'PredictVelocityStateDifferenceChart',
  data () {
    return {}
  },
  mounted () {
    this.initChart()
    this.$EventBus.$on('updatePredictVelocityStateDifferenceChart', (SatelliteStatesDifferenceList) => {
      this.updateChart(SatelliteStatesDifferenceList)
    })
  },
  methods: {
    initChart () {
      const dom = this.$refs.echartsRef
      chartInstance = echarts.init(dom)
    },
    updateChart (SatelliteStatesDifferenceList) {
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
            return this.echartsToolTipsFormatter(params, SatelliteStatesDifferenceList)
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
            'Kalman X轴速度差值',
            'Kalman Y轴速度差值',
            'Kalman Z轴速度差值',
            'Kalman 三轴速度差值',
            'TLE X轴速度差值',
            'TLE Y轴速度差值',
            'TLE Z轴速度差值',
            'TLE 三轴速度差值'
          ]
        },
        xAxis: {
          type: 'category',
          data: SatelliteStatesDifferenceList.map((data) => data.time)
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
        series: this.createSeries(SatelliteStatesDifferenceList)
      }

      chartInstance.setOption(option, true)
    },
    createSeries (SatelliteStatesDifferenceList) {
      const seriesNames = [
        { type: 'kalman', key: 'velocityX', name: 'Kalman X轴速度差值' },
        { type: 'kalman', key: 'velocityY', name: 'Kalman Y轴速度差值' },
        { type: 'kalman', key: 'velocityZ', name: 'Kalman Z轴速度差值' },
        { type: 'kalman', key: 'velocity', name: 'Kalman 三轴速度差值' },
        { type: 'tle', key: 'velocityX', name: 'TLE X轴速度差值' },
        { type: 'tle', key: 'velocityY', name: 'TLE Y轴速度差值' },
        { type: 'tle', key: 'velocityZ', name: 'TLE Z轴速度差值' },
        { type: 'tle', key: 'velocity', name: 'TLE 三轴速度差值' }
      ]
      return seriesNames.map((series) => ({
        name: series.name,
        type: 'line',
        sampling: 'lttb',
        data: SatelliteStatesDifferenceList.map((data) => {
          if (series.type === 'kalman') {
            const value = {
              value: [data.time, data.kalmanSatelliteStateDifference[series.key]],
              itemStyle: {}
            }
            return value
          } else if (series.type === 'tle') {
            const value = {
              value: [data.time, data.tleSatelliteStateDifference[series.key]],
              itemStyle: {}
            }
            return value
          }
        })
      }))
    },
    echartsToolTipsFormatter (params, SatelliteStatesDifferenceList) {
      let tooltipHtml = 'GNSS时间(UTC8): ' + params[0].axisValueLabel + '<br/>'
      let dataIndex
      params.forEach((item) => {
        dataIndex = item.dataIndex
        tooltipHtml += `<div style="color: ${item.color}">${item.marker} ${item.seriesName}: ${item.value[1]}</div>`
      })

      let SatelliteStatesDifference = SatelliteStatesDifferenceList[dataIndex]
      // Gnss数据
      let kalmanSatelliteStateDifference = SatelliteStatesDifference.kalmanSatelliteStateDifference
      let tleSatelliteStateDifference = SatelliteStatesDifference.tleSatelliteStateDifference
      let gnssData = kalmanSatelliteStateDifference.gnssData
      tooltipHtml += `<div style="grey">
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS X轴速度: ${gnssData.velocityX}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Y轴速度: ${gnssData.velocityY}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Z轴速度: ${gnssData.velocityZ}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位状态: ${gnssData.positioningValid}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位时间来源: ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}可用星数:
            ${gnssData.gnssDataSource === 0 ? gnssData.beidouAvailableSatellites : gnssData.gpsAvailableSatellites}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Kalman X轴速度: ${kalmanSatelliteStateDifference.predictSatelliteState.vx}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Kalman Y轴速度: ${kalmanSatelliteStateDifference.predictSatelliteState.vy}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Kalman Z轴速度: ${kalmanSatelliteStateDifference.predictSatelliteState.vz}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE X轴速度: ${tleSatelliteStateDifference.predictSatelliteState.vx}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Y轴速度: ${tleSatelliteStateDifference.predictSatelliteState.vy}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Z轴速度: ${tleSatelliteStateDifference.predictSatelliteState.vz}<br/>
        </div>`
      return tooltipHtml
    }
  },
  beforeDestroy () {
    if (chartInstance) {
      chartInstance.dispose()
    }
    this.$EventBus.$off('updatePredictVelocityStateDifferenceChart')
  }
}
</script>

<style scoped lang="scss"></style>
