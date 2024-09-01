<template>
  <div style="background-color: white;width: 100%">
    <div style="margin-left: 10px;margin-top: 10px">
      <span style="font-size: 20px;font-weight: bold">算法预测卫星位置与实际GNSS数据差值（m）</span>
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
  name: 'PredictPositionStateErrorChart',
  data () {
    return {
      t0: null // 用于存储t0时间点
    }
  },
  mounted () {
    this.initChart()
    this.$EventBus.$on('updatePredictPositionStateErrorChart', (predictSatelliteStateErrors, t0) => {
      this.t0 = t0 // 存储t0时间点
      this.updateChart(predictSatelliteStateErrors)
    })
  },
  methods: {
    initChart () {
      const dom = this.$refs.echartsRef
      chartInstance = echarts.init(dom)
    },
    updateChart (predictPositionStateErrors) {
      // 预处理数据（为了加入t0数据点用于MarkLine显示）
      const processedData = this.preprocessData(predictPositionStateErrors)

      const option = {
        grid: [
          {
            left: 60,
            right: 30,
            bottom: 50,
            containLabel: true
          }
        ],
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
            return this.echartsToolTipsFormatter(params, processedData)
          },
          extraCssText: 'max-height:100%;overflow:auto',
          showDelay: 0
        },
        legend: {
          selector: [
            {
              type: 'all',
              title: '全选'
            },
            {
              type: 'inverse',
              title: '反选'
            }
          ],
          data: [
            'Kalman X轴位置差值',
            'Kalman Y轴位置差值',
            'Kalman Z轴位置差值',
            'Kalman 三轴位置差值',
            'TLE X轴位置差值',
            'TLE Y轴位置差值',
            'TLE Z轴位置差值',
            'TLE 三轴位置差值'
          ],
          selected: {
            'Kalman X轴位置差值': false,
            'Kalman Y轴位置差值': false,
            'Kalman Z轴位置差值': false,
            'Kalman 三轴位置差值': true,
            'TLE X轴位置差值': false,
            'TLE Y轴位置差值': false,
            'TLE Z轴位置差值': false,
            'TLE 三轴位置差值': true
          }
        },
        xAxis: {
          type: 'category',
          data: processedData.map(data => data.time)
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
        series: this.createSeries(processedData)
      }

      chartInstance.setOption(option, true)
    },
    preprocessData (predictPositionStateErrors) {
      let t0Time = this.t0 ? new Date(this.t0).getTime() : null
      let t0Added = false

      // 构造t0 MarkLine 数据
      const t0MarkLineData = JSON.parse(JSON.stringify(predictPositionStateErrors[0]))
      t0MarkLineData.time = this.t0
      t0MarkLineData.fake = true
      t0MarkLineData.kalmanSatelliteStateError = {
        positionErrorX: null, positionErrorY: null, positionErrorZ: null, positionTotalError: null
      }
      t0MarkLineData.tleSatelliteStateError = {
        positionErrorX: null, positionErrorY: null, positionErrorZ: null, positionTotalError: null
      }

      const processedData = []
      predictPositionStateErrors.forEach((data) => {
        const currentTime = new Date(data.time).getTime()

        if (t0Time && !t0Added && currentTime > t0Time) {
          // 插入 t0 数据点
          processedData.push(t0MarkLineData)
          t0Added = true
        }

        processedData.push(data)

        if (currentTime === t0Time) {
          t0Added = true
        }
      })

      // 如果 t0 比所有数据都晚，在最后添加
      if (t0Time && !t0Added) {
        processedData.push(t0MarkLineData)
      }
      return processedData
    },
    createSeries (SatelliteStatesErrors) {
      const seriesNames = [
        { type: 'kalman', key: 'positionErrorX', name: 'Kalman X轴位置差值' },
        { type: 'kalman', key: 'positionErrorY', name: 'Kalman Y轴位置差值' },
        { type: 'kalman', key: 'positionErrorZ', name: 'Kalman Z轴位置差值' },
        { type: 'kalman', key: 'positionTotalError', name: 'Kalman 三轴位置差值' },
        { type: 'tle', key: 'positionErrorX', name: 'TLE X轴位置差值' },
        { type: 'tle', key: 'positionErrorY', name: 'TLE Y轴位置差值' },
        { type: 'tle', key: 'positionErrorZ', name: 'TLE Z轴位置差值' },
        { type: 'tle', key: 'positionTotalError', name: 'TLE 三轴位置差值' }
      ]

      return seriesNames.map(series => ({
        name: series.name,
        type: 'line',
        sampling: 'lttb',
        data: SatelliteStatesErrors.map(data => {
          const time = data.time
          const value = data[series.type + 'SatelliteStateError'][series.key]
          return {
            value: [time, value],
            itemStyle: data.fake ? { opacity: 0 } : {}
          }
        }),
        markLine: this.t0
          ? {
            silent: true,
            lineStyle: { type: 'dashed' },
            label: { formatter: '输入回测⬅ t0 ⮕未来预测' },
            data: [{ xAxis: this.t0 }]
          }
          : null
      }))
    },
    echartsToolTipsFormatter (params, predictSatelliteStateErrors) {
      let tooltipHtml = 'GNSS时间(UTC8): ' + params[0].axisValueLabel + '<br/>'
      let dataIndex
      params.forEach((item) => {
        dataIndex = item.dataIndex
        tooltipHtml += `<div style="color: ${item.color}">${item.marker} ${item.seriesName}: ${item.value[1]}</div>`
      })

      let SatelliteStatesError = predictSatelliteStateErrors[dataIndex]
      if (SatelliteStatesError.fake) {
        return ''
      }
      // Gnss数据
      let kalmanSatelliteStateError = SatelliteStatesError.kalmanSatelliteStateError
      let tleSatelliteStateError = SatelliteStatesError.tleSatelliteStateError
      let gnssData = kalmanSatelliteStateError.gnssData
      tooltipHtml += `<div style="grey">
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS X轴位置(m): ${gnssData.positionX}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Y轴位置(m): ${gnssData.positionY}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS Z轴位置(m): ${gnssData.positionZ}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位状态: ${gnssData.positioningValid}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS 定位时间来源: ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            GNSS ${gnssData.gnssDataSource === 0 ? '北斗' : 'GPS'}可用星数:
            ${gnssData.gnssDataSource === 0 ? gnssData.beidouAvailableSatellites : gnssData.gpsAvailableSatellites}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Kalman X轴位置(m): ${kalmanSatelliteStateError.predictSatelliteState.x}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Kalman Y轴位置(m): ${kalmanSatelliteStateError.predictSatelliteState.y}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            Kalman Z轴位置(m): ${kalmanSatelliteStateError.predictSatelliteState.z}<br/>
            <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE X轴位置(m): ${tleSatelliteStateError.predictSatelliteState.x}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Y轴位置(m): ${tleSatelliteStateError.predictSatelliteState.y}<br/>
          <span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:grey;"></span>
            TLE Z轴位置(m): ${tleSatelliteStateError.predictSatelliteState.z}<br/>
        </div>`
      return tooltipHtml
    }
  },
  beforeDestroy () {
    if (chartInstance) {
      chartInstance.dispose()
    }
    this.$EventBus.$off('updatePredictPositionStateErrorChart')
  }
}
</script>

<style scoped lang="scss"></style>
