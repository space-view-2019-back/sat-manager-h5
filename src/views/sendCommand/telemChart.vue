<template>
  <div>
    <div id="myChartSheet"
         ref="myChartSheet"
         style="width:600px;height:190px"></div>
  </div>
</template>
<script>
import * as echarts from 'echarts'

export default {
  data () {
    return {}
  },
  methods: {
    // 实时遥测进度柱状图
    drawLine () {
      let myChart = echarts.init(document.getElementById('myChartSheet'))
      myChart.setOption({
        color: ['#1890FF'],
        tooltip: {
          trigger: 'axis',
          axisPointer: { // 坐标轴指示器，坐标轴触发有效
            type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            axisTick: {
              alignWithLabel: true
            }
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: '直接访问',
            type: 'bar',
            barWidth: '60%',
            data: [10, 52, 200, 334, 390, 330, 220]
          }
        ]
      })
    }
  },
  mounted () {
    this.drawLine()
  }
}
</script>
<style lang="less" scoped>

</style>
