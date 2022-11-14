<template>
  <div id="frameEcharts" class="echarts" />
</template>

<script>
import { mapState } from 'vuex'
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'

let frameChartObj = null

export default {
  data() {
    return {
      currentPlan: {
        id: '1586955796185554945',
        code: 'MV03_2211081014',
        receiveStationId: '1353949284617293824',
        sendStationId: '1353949284617293824',
        scheduledStartTime: '2022-11-08 10:14:46',
        scheduledEndTime: '2022-11-08 10:22:55',
        actualStartTime: '2022-11-08 10:14:49',
        actualEndTime: '2022-11-08 10:22:59',
        maxElevation: '36.01',
        minElevation: '7',
        caretakerUserId: '1555087092698673153',
        updateTime: '2022-11-08 10:14:49',
        satelliteId: '12',
        isAutoAdd: false,
        status: 1,
        planType: 1,
        errorLog: '',
        uploadFlag: false,
        periodNum: 3833,
        taskType: 1,
      },
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.smartUpdateFrameQualityChart(this.currentPlan.id)
      this.initFrameEcharts()
    })
  },
  methods: {
    initFrameEcharts() {
      let options = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            // 坐标轴指示器，坐标轴触发有效
            type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
          },
        },
        toolbox: {
          feature: {
            // dataZoom: {
            //   yAxisIndex: false,
            // },
            // saveAsImage: {
            //   pixelRatio: 2,
            // },
          },
        },
        dataZoom: [
          {
            type: 'inside',
            start: 85,
          },
          // {
          //   type: 'slider',
          //   start: 85,
          // },
        ],
        legend: {
          top: '10%',
          right: '4%',
          data: ['正确帧', '错误帧', '无遥测帧'],
          textStyle: {
            color: '#ffffff',
            fontSize: 10,
          },
        },
        grid: {
          left: '4%',
          right: '4%',
          bottom: '20%',
          containLabel: true,
        },
        xAxis: [
          {
            type: 'category',
            data: [],
            axisLabel: {
              color: '#B2B2B3',
              fontSize: 10,
            },
          },
        ],
        yAxis: [
          {
            type: 'value',
            splitLine: {
              show: true,
              interval: 2,
              lineStyle: {
                color: ['#333'],
                type: 'dashed',
              },
            },
          },
        ],
        series: [
          {
            name: '正确帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              normal: {
                color: '#6CC3C5',
              },
            },
          },
          {
            name: '错误帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              normal: {
                color: '#E64949',
              },
            },
          },
          {
            name: '无遥测帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              normal: {
                color: '#E2B37F',
              },
            },
          },
        ],
      }
      frameChartObj = this.$echartsUtil.initEChart(
        document.getElementById('frameEcharts'),
        options
      )
    },
    /**
     * 更新遥测帧质量图时间
     */
    async updateFrameQualityChart(telemetryPlanId) {
      if (!telemetryPlanId) {
        return
      }
      let framePromise = await TelemetryFrameModel.queryFrameQualityData(
        this.satellite.id,
        telemetryPlanId
      )
      let echartsDataMap = framePromise.data.info

      let options = {
        xAxis: [
          {
            type: 'category',
            data: echartsDataMap.timeList,
          },
        ],
        series: [
          {
            name: '正确帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.rightCountList,
            itemStyle: {
              normal: {
                color: '#6CC3C5',
              },
            },
            large: true,
          },
          {
            name: '错误帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.wrongCountList,
            itemStyle: {
              normal: {
                color: '#E64949',
              },
            },
            large: true,
          },
          {
            name: '无遥测帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.emptyCountList,
            itemStyle: {
              normal: {
                color: '#E2B37F',
              },
            },
            large: true,
          },
        ],
      }
      frameChartObj.setOption(options)
    },
    async smartUpdateFrameQualityChart(planId) {
      while (true) {
        if (this.currentPlan && this.currentPlan.id === planId) {
          /* 如果 当前时间-预计结束时间>10分钟不再更新 */
          let { scheduledStartTime, scheduledEndTime } = this.currentPlan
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
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      // currentPlan: (state) => state.instructionSend.currentPlan,
    }),
  },
  watch: {
    // 'currentPlan.id': {
    //   async handler(newValue, oldValue) {
    //     newValue = '1588588571319762945'
    //     console.log(newValue)
    //     if (!newValue) {
    //       return
    //     }
    //     await this.smartUpdateFrameQualityChart(newValue)
    //   },
    //   immediate: true,
    // },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss">
.echarts {
  height: 100% !important;
  width: 100% !important;
  min-width: 400px;
}
</style>
