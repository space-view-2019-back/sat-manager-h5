<template>
  <div :class="['qualityChart',channelName]"/>
</template>

<script>
export default {
  props: {
    channelName: {
      type: String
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

      const data = this.preprocessData()
      let option = {
        title: {
          text: this.channelName,
          left: 'center'
        },
        tooltip: {},
        xAxis: {
          max: 'dataMax',
          splitLine: {
            show: false
          }
        },
        dataZoom: [
          {
            type: 'inside'
          },
          {
            type: 'slider'
          }
        ],
        yAxis: {
          max: 1
        },
        series: [
          {
            type: 'custom',
            animation: false,
            renderItem: function (params, api) {
              const yValue = api.value(2)
              let start = api.coord([api.value(0), yValue])
              let size = api.size([api.value(1) - api.value(0), yValue])
              return {
                type: 'rect',
                shape: {
                  x: start[0],
                  y: start[1],
                  width: size[0],
                  height: size[1]
                },
                style: api.style()
              }
            },
            dimensions: ['系统帧序号开始', '系统帧序号结束', '固定高度', '帧序号开始', '帧序号结束', '帧地址范围', '连续性标识'],
            encode: {
              x: [0, 1],
              y: 2,
              tooltip: [3, 4, 5],
              itemName: 6
            },
            data: data
          }
        ]
      }

      this.$echartsUtil.initEChart(chartDom, option)
    },
    /**
     * 数据预处理
     */
    preprocessData () {
      const colorArr = ['#5470C6', '#FAC858']
      let processedData = []
      const chartHeight = 1
      this.chartData.forEach(data => {
        const isContinuous = data.type === 1
        processedData.push({
          value: [data.systemCountStart, data.systemCountEnd, chartHeight, data.frameCountStart, data.frameCountEnd, data.frameAddressRange, isContinuous ? '连续帧' : '不连续帧'],
          itemStyle: {
            color: colorArr[isContinuous ? 0 : 1]
          }
        })
      })
      return processedData
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.qualityChart {
  height: 300px;
  width: 900px;
}
</style>
