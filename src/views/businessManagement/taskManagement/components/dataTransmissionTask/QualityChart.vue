<template>
  <div id="qualityChart"></div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  props: {
    rightCount: {
      type: Number,
      default: 0
    },
    errorCount: {
      type: Number,
      default: 0
    }
  },
  mounted () {
    this.initEChart()
  },
  methods: {
    initEChart () {
      let chartDom = document.getElementById('qualityChart')
      let myChart = echarts.init(chartDom)
      let option = {
        // title: {
        //   text: '数传数据质量图',
        //   left: 'center'
        // },
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'right',
          top: 'middle'
        },
        series: [
          {
            name: '数传数据质量',
            type: 'pie',
            radius: '50%',
            label: {
              normal: {
                show: true,
                position: 'inner',
                textStyle: {
                  fontSize: 16,
                  fontWeight: 400
                },
                formatter: '{d}%'
              }
            },
            data: [
              {
                value: this.rightCount,
                name: '正确帧'
              },
              {
                value: this.errorCount,
                name: '异常帧'
              }
            ],
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }

      option && myChart.setOption(option)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
#qualityChart {
  height: 300px;
}
</style>
