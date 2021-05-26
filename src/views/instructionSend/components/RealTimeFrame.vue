<!-- 实时遥测帧echarts组件 -->
<template>
  <el-card shadow="never" :body-style="{padding:'0px'}" class="real-time-frame__container">
    <div id="frameEcharts" class="real-time-frame__echarts"></div>
  </el-card>
</template>

<script>

export default {
  data () {
    return {
      /**
       * echarts图表
       */
      frameChart: {
        obj: null,
        options: null
      }
    }
  },
  mounted () {
    this.initFrameEcharts()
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
            data: ['15:33:01',
              '15:33:02', '15:33:03', '15:33:04',
              '15:33:05', '15:33:06', '15:33:07']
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
            data: [1, 1, 0, 1, 2, 0, 2],
            barWidth: 30,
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
            data: [1, 2, 0, 2, 1, 0, 0],
            barWidth: 30,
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
            data: [0, 0, 1, 0, 0, 1, 0],
            barWidth: 30,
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
