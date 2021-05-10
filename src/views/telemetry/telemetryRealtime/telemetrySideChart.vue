<template>
  <div class="projectCost">
    <div class="container">
      <vuedraggable v-model="list"
                    @update="updated"
                    :animation="1000">
        <transition-group>
          <div class="wrapper"
               v-for="item in list"
               :key="item.id">
            <div class="roseChart"></div>
          </div>
        </transition-group>
      </vuedraggable>
    </div>
  </div>
</template>

<script>
// 页面右下角可拖动图表集合
import vuedraggable from 'vuedraggable'

export default {
  components: { vuedraggable },
  data () {
    return {
      list: [ // 假数据
        {
          id: 1,
          price: {
            name: '项目一',
            resData: [
              {
                name: '订购费用',
                value: 12
              },
              {
                name: '饲养费用',
                value: 18
              },
              {
                name: '实验费用',
                value: 8
              },
              {
                name: '其他费用',
                value: 1
              },
              {
                name: '其他费用',
                value: 13
              },
              {
                name: '其他费用',
                value: 14
              },
              {
                name: '其他费用',
                value: 15
              }
            ]
          },
          type: 'line',
          title: '遥感电流折线图2'
        },
        {
          id: 2,
          price: {
            name: '项目二',
            resData: [
              {
                name: '订购费用',
                value: 18
              },
              {
                name: '饲养费用',
                value: 10
              },
              {
                name: '实验费用',
                value: 20
              },
              {
                name: '其他费用',
                value: 9
              }
            ]
          },
          type: 'bar',
          step: 'step',
          title: '遥感电流柱状图'
        }
      ]
    }
  },
  methods: {
    drawRose () {
      let echarts = require('echarts')
      let roseCharts = document.getElementsByClassName('roseChart') // 对应地使用ByClassName
      for (let i = 0; i < roseCharts.length; i++) { // 通过for循环，在相同class的dom内绘制元素
        let myChart = echarts.init(roseCharts[i])

        myChart.setOption({
          title: {
            text: this.list[i].title
          },
          xAxis: {
            type: 'category',
            data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          },
          yAxis: {
            type: 'value'
          },
          series: [{
            data: this.list[i].price.resData,
            type: this.list[i].type,
            step: 'start'
          }]
        })
      }
    },
    updated () {
      this.drawRose()
    }
  },
  mounted () {
    this.drawRose()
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
