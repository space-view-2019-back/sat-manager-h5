<template>
  <div class="projectCost">
    <div class="container">
      <vuedraggable v-model="subscribeChartList.subscribeCodes"
                    @update="updated"
                    :animation="1000">
        <transition-group>
          <div class="wrapper"
               v-for="item in subscribeChartList.subscribeCodes"
               :key="item">
            <div class="roseChart"></div>
          </div>
        </transition-group>
      </vuedraggable>
      <div id="roseChart"></div>
    </div>
  </div>
</template>

<script>
// 页面右下角可拖动图表集合
import vuedraggable from 'vuedraggable'
import * as echarts from 'echarts'

export default {
  components: { vuedraggable },
  props: {
    subscribeChartList: {
      type: Object
    }
  },
  data () {
    return {}
  },
  methods: {
    drawRose () {
      let roseCharts = document.getElementsByClassName('roseChart') // 对应地使用ByClassName
      for (let i = 0; i < this.subscribeChartList.subscribeCodes.length; i++) { // 通过for循环，在相同class的dom内绘制元素
        let myChart = echarts.init(roseCharts[i])
        myChart.setOption({
          title: {
            text: this.subscribeChartList.subscribeTitle[i]
          },
          xAxis: {
            type: 'category',
            data: this.subscribeChartList.satelliteTime ? this.subscribeChartList.satelliteTime[i] : []
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            data: this.subscribeChartList.subscribeChartMap[this.subscribeChartList.subscribeCodes[i]],
            type: 'line',
            step: 'start'
          }]
        })
      }
    },
    updated () {
      this.drawRose()
    }
  },
  watch: {
    subscribeChartList: {
      handler (val) {
        this.$nextTick(() => {
          this.drawRose()
        })
      },
      immediate: false,
      deep: true
    }
  }
}
</script>

<style lang="scss" scoped>
.roseChart {
  width: 99%;
  height: 400px;
  border: 1px solid #eaeaea;
  margin-bottom: 8px;
}
</style>
