<template>
  <div :class="['continuityChart',channelName]"/>
</template>

<script>
export default {
  props: {
    channelName: {
      type: String
    },
    originData: {
      type: Object
    },
    chartData: {
      type: Array
    }
  },
  mounted () {
    this.initEChart()
  },
  methods: {
    initEChart () {
      let chartDom = document.getElementsByClassName(this.channelName)[0]
      let option = {
        title: {
          text: this.channelName,
          left: 10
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
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          formatter: (params) => {
            let xAxis = params[0].axisValue
            let currentDetail = this.originData[xAxis.toString()]
            return `<span style="font-weight: bold">帧类型：</span>${currentDetail.type === 1 ? '连续帧' : '缺失帧'}<br/>` +
              `<span style="font-weight: bold">帧序号：</span>${xAxis}<br/>` +
              `<span style="font-weight: bold">帧地址：</span>${currentDetail.frameAddress}`
          }
        },
        grid: {
          bottom: 90
        },
        dataZoom: [
          {
            type: 'inside'
          },
          {
            type: 'slider'
          }
        ],
        xAxis: {
          type: 'value',
          max: 'dataMax',
          splitLine: {
            show: false
          }
        },
        yAxis: {
          splitArea: {
            show: false
          }
        },
        series: [
          {
            type: 'bar',
            large: true,
            data: this.chartData
          }
        ]
      }
      this.$echartsUtil.initEChart(chartDom, option)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.continuityChart {
  height: 300px;
  width: 900px;
}
</style>
