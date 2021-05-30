<template>
  <div id="frameQualityChart"></div>
</template>

<script>

import FrameModel from 'api/FrameModel'

export default {
  name: 'FrameQualityChart',
  data () {
    return {
      chart: {
        object: null,
        option: {},
        xDataZoom: {
          startValue: null,
          endValue: null
        },
        updateIntervalId: null
      }
    }
  },
  methods: {
    async initFrameQualityChart (plan) {
      let {
        actualStartTime,
        actualEndTime,
        scheduledEndTime,
        satelliteId
      } = plan
      let condition = {
        satelliteId
      }

      /* 如果实际出境时间为空则用预计过境时间+5分钟做终止时间 */
      let endTime = null
      if (actualEndTime) {
        endTime = actualEndTime
      } else {
        let temp = new Date(scheduledEndTime)
        temp.setTime(temp.setMinutes(temp.getMinutes() + 5))
        endTime = this.$dateUtil.formatTimeStamp(temp.getTime())
      }

      condition.timeRange = [
        actualStartTime,
        endTime
      ]
      let promise = await FrameModel.getFrameQualityData(condition)
      let data = promise.data.info
      if (this.chart.object) {
        this.chart.object.clear()
      }
      this.chart.option = {
        title: {
          text: '遥测帧质量图',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: this.toolTipsFormatter
        },
        xAxis: {
          data: data.time
        },
        yAxis: {
          splitLine: {
            show: false
          },
          max: 1,
          splitNumber: 1
        },
        toolbox: {
          left: 'right',
          feature: {
            dataZoom: {
              yAxisIndex: 'none'
            },
            restore: {},
            saveAsImage: {}
          }
        },
        dataZoom: [{
          // startValue: '2014-06-01'
        }, {
          type: 'inside'
        }],
        series: {
          name: '遥测帧数量',
          type: 'bar',
          data: data.value,
          // large: true,
          itemStyle: {
            normal: {
              // 这里是重点
              color: function (params) {
                let colorList = [
                  '#C23531',
                  '#749F83',
                  '#E6A23C',
                  '#2CABE2'
                ]
                if (params.value === 1.0001) {
                  return colorList[1]
                } else if (params.value === 1.0) {
                  return colorList[0]
                } else {
                  return colorList[2]
                }
              }
            }
          }
        }
      }
      /* 初始化echart obj */
      this.chart.object = this.$echartsUtil.initSvgEChart(document.getElementById('frameQualityChart'), this.chart.option, { renderer: 'svg' })
      this.chart.object.resize({
        height: '200px'
      })
      /* 实时更新测控质量图 */
      clearInterval(this.chart.updateIntervalId)
      if (plan.actualStartTime && !plan.actualEndTime) { // 只有卫星正在过境但又没有出境时候才实时更新
        this.chart.updateIntervalId = setInterval(async () => {
          let promise = await FrameModel.getFrameQualityData(condition)
          let data = promise.data.info
          this.chart.object.setOption({
            xAxis: {
              data: data.time
            },
            series: {
              data: data.value
            }
          })
        }, 1000)
      }
    },
    stopUpdateChartData () {
      clearInterval(this.chart.updateIntervalId)
    },
    clearFrameQualityChart () {
      if (this.chart.object) {
        this.chart.object.clear()
      }
    },
    toolTipsFormatter (params, ticket, callback) {
      let current = params[0]
      let time = current.name
      let value = Math.floor(current.value)
      let tipString = `${time}<br/>`
      tipString += `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:${current.color}'></span>`
      tipString += (`${current.seriesName} : ${value}`)
      return tipString
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>

</style>
