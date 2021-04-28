<template>
  <div>
    <div>
      <div id="myChartSheet"
           ref="myChartSheet"
           style="width:500px;height:400px"></div>
    </div>
  </div>
</template>
<script>
// table栏展开图表
import * as echarts from 'echarts'

export default {
  props: {
    devicePressure: {
      type: Array,
      require: true
    },
    dataTime: {
      type: Array
    }
  },

  data () {
    return {
      upPressure: this.devicePressure
    }
  },
  mounted () {
    this.drawLine()
  },
  watch: {
    devicePressure (newData, oldData) {
      this.upPressure = newData
      this.drawLine()
    },
  },
  methods: {
    drawLine () {
      // 基于准备好的dom，初始化echarts实例
      let visualOneChart = echarts.init(document.getElementById('myChartSheet'))
      // 绘制图表
      visualOneChart.setOption({
        xAxis: {
          type: 'category',
          data: this.dataTime
        },
        yAxis: {
          type: 'value'
        },
        dataZoom: [{
          // type: 'inside'
        }],
        series: [{
          data: this.upPressure,
          type: 'line'
        }]
      })
    }
  }
}
</script>
<style lang="less" scoped>
</style>
