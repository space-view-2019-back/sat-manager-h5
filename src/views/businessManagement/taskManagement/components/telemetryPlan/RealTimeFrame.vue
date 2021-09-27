<!-- 实时遥测帧echarts组件 -->
<template>
  <div id="frameEcharts"/>
</template>

<script>
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'

let frameChartObj = null

export default {
  props: {
    satelliteId: {
      type: String
    },
    plan: {
      type: Object
    }
  },
  data () {
    return {
      /**
       * echarts图表
       */
      frameChart: {
        updateIntervalId: null
      }
    }
  },
  mounted () {
    this.initChart()
    this.autoUpdateChart()
  },
  beforeDestroy () {
    clearInterval(this.frameChart.updateIntervalId)
  },
  methods: {
    initChart () {
      let options = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        toolbox: {
          feature: {
            dataZoom: {
              yAxisIndex: false
            },
            saveAsImage: {
              pixelRatio: 2
            }
          }
        },
        dataZoom: [{
          type: 'inside'
        }, {
          type: 'slider'
        }],
        legend: {
          top: '3%',
          data: ['正确帧', '错误帧', '无遥测帧']
        },
        grid: {
          left: '5%',
          right: '2%',
          bottom: '20%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            data: []
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: '正确帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              normal: {
                color: '#16A5A3'
              }
            }
          },
          {
            name: '错误帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              normal: {
                color: '#EC6091'
              }
            }
          },
          {
            name: '无遥测帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              normal: {
                color: '#fbc78d'
              }
            }
          }
        ]
      }
      frameChartObj = this.$echartsUtil.initEChart(document.getElementById('frameEcharts'), options)
      this.updateChart()
    },
    /**
     * 更新遥测帧质量图时间
     */
    async updateChart () {
      let planId = this.plan.id
      let satelliteId = this.satelliteId
      if (!planId || !satelliteId) {
        return
      }
      let framePromise = await TelemetryFrameModel.queryFrameQualityData(satelliteId, planId)
      let echartsDataMap = framePromise.data.info

      let options = {
        xAxis: [
          {
            type: 'category',
            data: echartsDataMap.timeList
          }
        ],
        series: [
          {
            name: '正确帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.rightCountList,
            itemStyle: {
              normal: {
                color: '#16A5A3'
              }
            }
            //  large: true
          },
          {
            name: '错误帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.wrongCountList,
            itemStyle: {
              normal: {
                color: '#EC6091'
              }
            }
            // large: true
          },
          {
            name: '无遥测帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.emptyCountList,
            itemStyle: {
              normal: {
                color: '#fbc78d'
              }
            }
            // large: true
          }
        ]
      }
      frameChartObj.setOption(options)
    },
    autoUpdateChart () {
      /* 如果 已有实际结束时间 && 当前时间-预计结束时间>10分钟不再更新 */
      let {
        scheduledEndTime,
        actualEndTime
      } = this.plan
      if (actualEndTime && this.$dateUtil.duration(scheduledEndTime, new Date(), 'minutes') > 10) {
        return
      }
      this.frameChart.updateIntervalId = setInterval(() => {
        this.updateChart()
      }, 1000)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
#frameEcharts {
  height: 100%;
  width: 100%;
  min-height: 200px;
  min-width: 200px;
}
</style>
