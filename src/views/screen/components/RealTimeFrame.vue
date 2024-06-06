<template>
  <div>
    <div :id="`frameEcharts${identify}`" class="echarts" />
  </div>
</template>

<script>
import * as echarts from 'echarts'
import TelemetryFrameModel from 'api/sat-telemetry/TelemetryFrameModel'

let frameChartObj = null

export default {
  props: {
    stopUpdate: {
      type: Boolean,
      default: false,
    },
    identify: {
      type: String,
      default: '',
    },
    currentPlan: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  watch: {
    currentPlan: {
      async handler(newValue) {
        if (
          !newValue ||
          !newValue.satelliteId ||
          !newValue.id ||
          this.newValueId === newValue.id
        ) {
          return
        }
        this.id = ''
        this.newValueId = newValue.id
        await this.smartUpdateFrameQualityChart()
      },
      immediate: false,
      deep: true,
    },
  },
  data() {
    return {
      isExit: false,
      id: '',
      newValueId: '',
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.smartUpdateFrameQualityChart()
      this.initFrameEcharts()
    })
  },
  beforeDestroy() {
    this.isExit = true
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
            start: 90,
          },
          {
            bottom: '5%',
            type: 'slider',
            start: 90,
            height: '10%',
            showDetail: false,
          },
        ],
        legend: {
          top: '0',
          right: '14%',
          data: ['正确帧', '错误帧', '无遥测帧'],
          itemWidth: 12,
          itemHeight: 3,
          textStyle: {
            color: '#ffffff',
            fontSize: 10,
          },
        },
        grid: {
          top: '20%',
          left: '1%',
          right: '1%',
          bottom: '15%',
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
              show: false,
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
              // normal: {
              //   // color: '#6CC3C5',
              // },
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(0, 194, 194, 1)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0)' },
              ]),
            },
          },
          {
            name: '错误帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              // normal: {
              //   color: '#E64949',
              // },
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(245, 113, 54, 1)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0)' },
              ]),
            },
          },
          {
            name: '无遥测帧',
            type: 'bar',
            stack: '遥测帧',
            data: [],
            itemStyle: {
              // normal: {
              //   color: '#E2B37F',
              // },
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(255, 255, 255, 1)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0)' },
              ]),
            },
          },
        ],
      }
      frameChartObj = this.$echartsUtil.initEChart(
        document.getElementById(`frameEcharts${this.identify}`),
        options
      )
    },
    /**
     * 更新遥测帧质量图时间
     */
    async updateFrameQualityChart(telemetryPlanId) {
      let framePromise = await TelemetryFrameModel.queryFrameQualityData(
        this.currentPlan.satelliteId,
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
              // normal: {
              //   color: '#6CC3C5',
              // },
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(0, 194, 194, 1)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0)' },
              ]),
            },
            large: true,
          },
          {
            name: '错误帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.wrongCountList,
            itemStyle: {
              // normal: {
              //   color: '#E64949',
              // },
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(245, 113, 54, 1)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0)' },
              ]),
            },
            large: true,
          },
          {
            name: '无遥测帧',
            type: 'bar',
            stack: '遥测帧',
            data: echartsDataMap.emptyCountList,
            itemStyle: {
              // normal: {
              //   color: '#E2B37F',
              // },
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(255, 255, 255, 1)' },
                { offset: 1, color: 'rgba(255, 255, 255, 0)' },
              ]),
            },
            large: true,
          },
        ],
      }
      frameChartObj.setOption(options)
    },
    async smartUpdateFrameQualityChart() {
      const id = this.$fun.getSnowFlakeId()
      while (!this.isExit && (this.id === id || this.id === '')) {
        if (this.stopUpdate) {
          await this.$threadUtil.sleep(3000)
          continue
        }
        if (this.currentPlan && this.currentPlan.id) {
          /* 如果 当前时间-预计结束时间>10分钟不再更新 */
          let { scheduledStartTime, scheduledEndTime } = this.currentPlan
          if (this.$dateUtil.duration(scheduledEndTime, new Date(), 'minutes') > 15) {
            /* 过境超过15分钟，仅更新一次 */
            await this.updateFrameQualityChart(this.currentPlan.id)
            this.id = id
            break
          }
          /* 如果 预计开始时间-当前时间>10分钟 */
          if (this.$dateUtil.duration(new Date(), scheduledStartTime, 'minutes') > 10) {
            /* 离过境还有超过10分钟，10秒更新一次 */
            await this.updateFrameQualityChart(this.currentPlan.id)
            this.id = id
            await this.$threadUtil.sleep(10000)
            continue
          }
          await this.updateFrameQualityChart(this.currentPlan.id)
          this.id = id
          await this.$threadUtil.sleep(800)
        } else {
          await this.$threadUtil.sleep(300)
        }
      }
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss">
.echarts {
  height: 100% !important;
  width: 100% !important;
  min-width: auto !important;
}
</style>
