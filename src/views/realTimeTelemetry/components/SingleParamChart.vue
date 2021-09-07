<template>
  <div :class="['singleParamChart',`${param.id}_ParamChart`]"></div>
</template>

<script>

import { mapState } from 'vuex'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import pakoUtil from 'utils/pakoUtil'

export default {
  props: {
    param: {
      type: Object
    }
  },
  components: {},
  data () {
    return {
      chart: {
        obj: null
      }
    }
  },
  mounted () {
    this.$nextTick(() => {
      this.initSingleParamChart()
      this.getHistoryData()
    })
  },
  methods: {
    initSingleParamChart () {
      let option = {
        tooltip: {
          trigger: 'axis'
        },
        title: {
          left: 'center',
          text: `${this.param.paraName}(${this.param.paraCode})实时遥测图`
        },
        toolbox: {
          feature: {
            dataZoom: {
              yAxisIndex: 'none'
            },
            restore: {},
            saveAsImage: {}
          }
        },
        xAxis: {
          type: 'time',
          boundaryGap: false
        },
        yAxis: {
          type: 'value'
        },
        dataZoom: [{
          type: 'inside'
        }, {}],
        series: [
          {
            name: `${this.param.paraName}(${this.param.paraCode})`,
            type: 'line',
            sampling: 'lttb',
            showSymbol: false,
            data: []
          }
        ]
      }

      this.chart.obj = this.$echartsUtil.initEChart(document.getElementsByClassName(`${this.param.id}_ParamChart`)[0], option)
    },
    async getHistoryData () {
      if (!this.currentTelemetryPlan) {
        return
      }

      let promise = await ParamDataModel.query(this.param.satelliteId, [this.param.id], 2, 2
        , [this.currentTelemetryPlan.actualStartTime, this.$dateUtil.getCurrentTime()])
      let allData = JSON.parse(pakoUtil.unzip(promise.data.info))
      let tableDataArr = []
      Object.keys(allData).forEach(satTime => {
        tableDataArr.push([satTime, allData[satTime][0].paramValue])
      })
      this.appendDataToChart(tableDataArr)
    },
    appendDataToChart (paramDataArr) {
      let currentSeries = this.chart.obj.getOption().series[0].data
      currentSeries = currentSeries.concat(paramDataArr)
      console.log(currentSeries)
      this.chart.obj.setOption({
        series: [{
          data: currentSeries
        }]
      })
      setTimeout(() => {
        this.chart.obj.resize()
      }, 300)
    }
  },
  computed: {
    ...mapState({
      currentTelemetryPlan: state => state.realTimeDisplay.currentTelemetryPlan,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    }),
    currentParamSatelliteTime () {
      return this.subscribedParamsMap[this.param.id].satelliteTime
    }
  },
  watch: {
    currentParamSatelliteTime: {
      handler (newVal, oldVal) {
        this.appendDataToChart([[newVal, this.subscribedParamsMap[this.param.id].paramValue]])
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.singleParamChart {
  width: 100%;
  height: 400px !important;
  box-shadow: 0 2px 1px 0 rgba(0, 0, 0, .1);
  border: 1px solid #EBEEF5;
  background-color: #FFF;
  color: #303133;
  flex-shrink: 0
}
</style>
