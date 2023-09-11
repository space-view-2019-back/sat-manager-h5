<template>
  <div ref="chartContainer" class="singleParamChart">
    <i class="vue-draggable-handle el-icon-rank"></i>
    <div class="no-drag" :class="`${''+ packageName + param.id}_ParamChart`"></div>
  </div>
</template>

<script>

import { mapGetters, mapState } from 'vuex'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
// import globalFunction from 'utils/globalFunction'

export default {
  props: {
    param: {
      type: Object,
      default: () => {
        return {
          id: null
        }
      }
    },
    chartSize: {
      type: Object
    },
    packageName: {
      type: String
    }
  },
  components: {},
  data () {
    return {
      chart: {
        obj: null
      },
      tableDataArr: []
    }
  },
  mounted () {
    this.initSingleParamChart()
    this.getHistoryData()
    this.defRestore()
  },
  methods: {
    initHeight () {
      let height = this.chartSize.height
      let width = this.chartSize.width
      Object.defineProperty(document.getElementsByClassName(`${this.param.id}_ParamChart`)[0], 'clientWidth', {
        get: function () {
          return width
        }
      })
      Object.defineProperty(document.getElementsByClassName(`${this.param.id}_ParamChart`)[0], 'clientHeight', {
        get: function () {
          return height
        }
      })
      this.initSingleParamChart()
    },
    initSingleParamChart () {
      if (!this.param?.id) {
        this.chart.obj?.clear()
        return
      }
      if (this.chart.obj) return
      let option = {
        tooltip: {
          trigger: 'axis'
        },
        title: {
          top: '5%',
          left: 'center',
          text: `${this.param.paraName}(${this.param.paraCode})实时遥测图`,
          textStyle: {
            fontSize: 15
          }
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
        legend: {
          data: [`${this.param.paraName}(${this.param.paraCode})`]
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
            step: 'start',
            sampling: 'lttb',
            showSymbol: false,
            data: []
          }
        ],
        grid: {
          left: 10,
          containLabel: true
        }
      }
      let dom = document.getElementsByClassName(`${'' + this.packageName + this.param.id}_ParamChart`)[0]
      this.chart.obj = this.$echartsUtil.initEChart(dom, option)
      // this.resizeChart(300, 320)
    },
    resizeChart (newHPx, newWPx) {
      this.chart.obj.resize({
        height: newHPx,
        width: newWPx
      })
    },
    // resizeChart: globalFunction.debounce(function (newHPx, newWPx) {
    //   // debugger
    //   this.chart.obj.resize({
    //     height: newHPx,
    //     width: newWPx
    //   })
    // }, 500),
    async getHistoryData () {
      if (!this.currentTelemetryPlan) {
        return
      }
      let promise = await ParamDataModel.query(this.satellite.id, [this.param.id], [1, 2], 2
        , [this.currentTelemetryPlan.actualStartTime, this.$dateUtil.getCurrentTime()])
      let allData = promise.data.info
      this.tableDataArr = []
      Object.keys(allData).forEach(satTime => {
        this.tableDataArr.push([satTime, allData[satTime][0].paramValue])
      })
      this.appendDataToChart(this.tableDataArr)
    },
    appendDataToChart (paramDataArr) {
      let currentSeries = this.chart.obj.getOption().series[0].data
      currentSeries = currentSeries.concat(paramDataArr)
      this.chart.obj.setOption({
        series: [{
          data: currentSeries
        }]
      })
      setTimeout(() => {
        this.chart.obj.resize()
      }, 300)
    },
    defRestore () {
      this.chart.obj.on('restore', () => {
        this.appendDataToChart(this.tableDataArr)
      })
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite,
      currentTelemetryPlan: state => state.realTimeDisplay.currentTelemetryPlan,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    }),
    ...mapGetters(['subscribedUserConfig']),
    currentParamSatelliteTime () {
      if (!this.param?.id) return
      return this.subscribedParamsMap[this.param.id]?.satelliteTime
    }
  },
  watch: {
    currentParamSatelliteTime: {
      handler (newVal, oldVal) {
        if (newVal) this.appendDataToChart([[newVal, this.subscribedParamsMap[this.param.id]?.paramValue]])
      }
    },
    chartSize (newData) {
      if (newData.height) {
        // this.$nextTick(() => this.initHeight())
      }
    },
    subscribedUserConfig (data) {
      this.$nextTick(() => this.initSingleParamChart())
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.singleParamChart {
  width: 100%;
  height: calc(100% - 18px);
  border-radius: 3px;
  border: 1px solid #ebeef5;
  background-color: #FFF;
  color: #303133;
  flex-shrink: 0;

  .vue-draggable-handle {
    width: 18px;
    height: 18px;
    font-size: 18px;
    border-radius: 50%;
    margin-left: 10px;
  }

  & > div {
    width: 100%;
    height: 310px;
  }
}
</style>
