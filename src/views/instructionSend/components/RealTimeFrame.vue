<!-- 实时遥测帧echarts组件 -->
<template>
  <el-card shadow="never" :body-style="{padding:'0px'}" class="real-time-frame__container">
    <div id="frameEcharts" class="real-time-frame__echarts"></div>
  </el-card>
</template>

<script>

import { mapState } from 'vuex'
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'
import SatelliteModel from 'api/sat_satellite/SatelliteModel'

export default {
  data () {
    return {
      /**
       * echarts图表
       */
      frameChart: {
        obj: null,
        options: null,
        updateIntervalId: null
      }
    }
  },
  mounted () {
    this.$nextTick(() => {
      this.initFrameEcharts()
    })
  },
  beforeDestroy () {
    clearInterval(this.frameChart.updateIntervalId)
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
      this.frameChart.obj = this.$echartsUtil.initEChartByOption('frameEcharts', options)
    },
    /**
     * 更新遥测帧质量图时间
     */
    async updateFrameQualityChart () {
      let promise = await SatelliteModel.preTelemetryPlan(this.satellite.id)
      if (!promise.data.status) {
        return
      }
      let telemetryPlanId = promise.data.info.id
      // !!!!!!测试数据
      // let telemetryPlanId = '1397034400927977473'
      let framePromise = await TelemetryFrameModel.queryFrameQualityData(telemetryPlanId)
      let frameDataQualityArr = framePromise.data.info
      let timeArr = []
      let rightArr = []
      let wrongArr = []
      let emptyArr = []
      frameDataQualityArr.forEach(frameDataQuality => {
        timeArr.push(frameDataQuality.current)
        rightArr.push(frameDataQuality.rightCount)
        wrongArr.push(frameDataQuality.wrongCount)
        emptyArr.push(frameDataQuality.emptyCount)
      })

      let options = {
        xAxis: [
          {
            type: 'category',
            data: timeArr
          }
        ],
        series: [
          {
            name: '正确帧',
            type: 'bar',
            stack: '遥测帧',
            data: rightArr,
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
            data: wrongArr,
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
            data: emptyArr,
            itemStyle: {
              normal: {
                color: '#fbc78d'
              }
            }
          }
        ]
      }
      this.frameChart.obj.setOption(options)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite
    })
  },
  watch: {
    satellite (newSat, oldSat) {
      let satId = newSat.id
      if (!satId) {
        return
      }
      /* 更新遥测帧数据信息 */
      if (this.frameChart.updateIntervalId) {
        clearInterval(this.frameChart.updateIntervalId)
        this.frameChart.updateIntervalId = null
      }
      this.frameChart.updateIntervalId = setInterval(() => {
        this.updateFrameQualityChart()
      }, 1000)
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
