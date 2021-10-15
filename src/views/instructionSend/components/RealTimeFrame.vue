<!-- 实时遥测帧echarts组件 -->
<template>
  <el-card shadow="never" :body-style="{padding:'0px'}" class="instruction-send-real-time-frame__container">
    <div id="frameEcharts" class="echarts"/>
  </el-card>
</template>

<script>

import { mapState } from 'vuex'
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'

let frameChartObj = null

export default {
  data () {
    return {
      /**
       * echarts图表
       */
      frameChart: {
        updateTimeOutId: null
      }
    }
  },
  mounted () {
    this.$nextTick(() => {
      this.initFrameEcharts()
    })
  },
  beforeDestroy () {
    clearTimeout(this.frameChart.updateTimeOutId)
  },
  methods: {
    initFrameEcharts () {
      let options = {
        tooltip: {
          trigger: 'axis',
          axisPointer: { // 坐标轴指示器，坐标轴触发有效
            type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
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
          type: 'inside',
          start: 85
        }, {
          type: 'slider',
          start: 85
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
    },
    /**
     * 更新遥测帧质量图时间
     */
    async updateFrameQualityChart (telemetryPlanId) {
      if (!telemetryPlanId) {
        return
      }
      // !!!!!!测试数据
      // telemetryPlanId = '1397034400927977473'
      let framePromise = await TelemetryFrameModel.queryFrameQualityData(this.satellite.id, telemetryPlanId)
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
            },
            large: true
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
            },
            large: true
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
            },
            large: true
          }
        ]
      }
      frameChartObj.setOption(options)

      if (this.currentPlan && this.currentPlan.id === telemetryPlanId) {
        /* 如果 当前时间-预计结束时间>10分钟不再更新 */
        let { scheduledEndTime } = this.currentPlan
        if (this.$dateUtil.duration(scheduledEndTime, new Date(), 'minutes') > 10) {
          return
        }

        setTimeout(() => {
          this.frameChart.updateTimeOutId = this.updateFrameQualityChart(telemetryPlanId)
        }, 1500)
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite,
      currentPlan: state => state.instructionSend.currentPlan
    })
  },
  watch: {
    'currentPlan.id': {
      handler (newValue, oldValue) {
        if (!newValue) {
          return
        }
        this.updateFrameQualityChart(newValue)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send-real-time-frame__container {
  .el-card__body {
    height: 100%;
  }

  .echarts {
    height: 100% !important;
    width: 100% !important;
    min-width: 400px;
  }
}
</style>
