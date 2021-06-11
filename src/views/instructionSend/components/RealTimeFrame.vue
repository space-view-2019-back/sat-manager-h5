<!-- 实时遥测帧echarts组件 -->
<template>
  <el-card shadow="never" :body-style="{padding:'0px'}" class="real-time-frame__container">
    <div id="frameEcharts" class="real-time-frame__echarts"></div>
  </el-card>
</template>

<script>

import { mapState } from 'vuex'
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'

export default {
  data () {
    return {
      /**
       * echarts图表
       */
      frameChart: {
        obj: null,
        options: null,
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
          type: 'inside'
        }, {
          type: 'slider'
        }],
        legend: {
          data: ['正确帧', '错误帧', '空帧']
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '10%',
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
            name: '空帧',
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
      this.frameChart.options = options
      this.frameChart.obj = this.$echartsUtil.initEChart(document.getElementById('frameEcharts'), options)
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
            name: '空帧',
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
      this.frameChart.obj.setOption(options)

      setTimeout(() => {
        this.frameChart.updateTimeOutId = this.updateFrameQualityChart(this.telemetryPlanId)
      }, 700)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite,
      telemetryPlanId: state => state.instructionSend.telemetryPlanId
    })
  },
  watch: {
    telemetryPlanId (newValue, oldValue) {
      if (!newValue) {
        return
      }
      /* 更新遥测帧数据信息 */
      if (this.frameChart.updateTimeOutId) {
        clearTimeout(this.frameChart.updateTimeOutId)
        this.frameChart.updateTimeOutId = null
      }
      this.updateFrameQualityChart(newValue)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.real-time-frame {
  &__container {
    .el-card__body {
      height: 100%;
    }

    .real-time-frame {
      &__echarts {
        height: 100% !important;
        width: 100% !important;
        min-width: 400px;
      }
    }
  }
}
</style>
