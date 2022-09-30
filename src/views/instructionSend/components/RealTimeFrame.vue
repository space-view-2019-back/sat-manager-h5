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
    return {}
  },
  mounted () {
    this.$nextTick(() => {
      this.initFrameEcharts()
    })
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
    },
    async smartUpdateFrameQualityChart (planId) {
      while (true) {
        if (this.currentPlan && this.currentPlan.id === planId) {
          /* 如果 当前时间-预计结束时间>10分钟不再更新 */
          let {
            scheduledStartTime,
            scheduledEndTime
          } = this.currentPlan
          if (this.$dateUtil.duration(scheduledEndTime, new Date(), 'minutes') > 15) {
            /* 过境超过15分钟，仅更新一次 */
            await this.updateFrameQualityChart(planId)
            break
          }
          /* 如果 预计开始时间-当前时间>10分钟 */
          if (this.$dateUtil.duration(new Date(), scheduledStartTime, 'minutes') > 10) {
            /* 离过境还有超过10分钟，10秒更新一次 */
            await this.updateFrameQualityChart(planId)
            await this.$threadUtil.sleep(10000)
            continue
          }
          await this.updateFrameQualityChart(planId)
          await this.$threadUtil.sleep(800)
        } else {
          /* 圈次更换了，终止循环 */
          break
        }
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite,
      currentPlan: state => state.instructionSend.currentPlan
    })
  },
  watch: {
    'currentPlan.id': {
      async handler (newValue, oldValue) {
        if (!newValue) {
          return
        }

        await this.smartUpdateFrameQualityChart(newValue)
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
