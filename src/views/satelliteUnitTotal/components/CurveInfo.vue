<template>
  <div v-if="show" class="ruleInterpretation">
    <div class="header">
      <div class="title">
        <img src="@/assets/images/icon/back.svg" width="20px" @click="back" />
        详情
      </div>
    </div>
    <div class="content">
      <div class="title">2023-05-10 17:22:25 ~ 2023-05-10 17:22:25 故障圈次总数: 18</div>

      <div class="charts">
        <div class="chart" :id="`chart${index}`" v-for="(item, index) in 4" :key="item">
          {{ index }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
export default {
  data() {
    return {
      show: false,
      input1: '',
      chart: {},
    }
  },
  methods: {
    cellClick({ row }) {
      console.log(row, 'row')
    },
    async showExpand(row) {
      await this.$refs.xTable.toggleRowExpand(row)
    },
    back() {
      this.show = false
    },
    expandVisibleMethod({ row }) {
      if (row.sex === '1') {
        return false
      }
      return true
    },
    initChart(id) {
      if (this.chart[id]) {
        this.chart[id]?.clear()
      }
      const chartDom = document.getElementById(id)
      if (!chartDom) {
        setTimeout(() => {
          this.initChart(id)
        }, 20)
        return
      }
      var myChart = echarts.init(chartDom)
      var option

      option = {
        xAxis: {
          type: 'category',
          boundaryGap: false,
        },
        yAxis: {
          type: 'value',
          boundaryGap: [0, '30%'],
        },
        backgroundColor: '#f5f6f7',
        grid: {
          left: '1%',
          right: '4%',
          bottom: '4%',
          containLabel: true,
        },
        visualMap: {
          type: 'piecewise',
          show: false,
          dimension: 0,
          seriesIndex: 0,
          pieces: [
            {
              gt: 1,
              lt: 3,
              color: '#fde2e2',
            },
            {
              gt: 5,
              lt: 7,
              color: '#fde2e2',
            },
          ],
        },
        series: [
          {
            type: 'line',
            smooth: 0.6,
            symbol: 'none',
            lineStyle: {
              color: '#64b0fd',
              width: 2,
            },
            areaStyle: {},
            data: [
              ['2019-10-10', 0],
              ['2019-10-11', 560],
              ['2019-10-12', 750],
              ['2019-10-13', 580],
              ['2019-10-14', 0],
              ['2019-10-15', 300],
              ['2019-10-16', 450],
              ['2019-10-17', 300],
              ['2019-10-18', 0],
            ],
          },
        ],
      }

      option && myChart.setOption(option)
    },
  },
  mounted() {
    this.$EventBus.$on('showCurveInfo', (data) => {
      console.log(data, 'data')
      this.show = true
      for (let i = 0; i < 4; i++) {
        this.initChart(`chart${i}`)
      }
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showCurveInfo')
  },
}
</script>

<style lang="scss" scoped>
.ruleInterpretation {
  position: absolute;
  top: 0;
  right: 0;
  width: 100%;
  height: 100%;
  background-color: #fff;
  z-index: 999;

  .header {
    padding: 10px 20px;
    .title {
      display: flex;
      align-items: center;
      width: 100%;
      line-height: 20px;
      height: 40px;
      border-bottom: 1px solid #edeff3;
    }
    img {
      margin-right: 10px;
      cursor: pointer;
    }
  }

  .content {
    padding: 20px;
    height: calc(100% - 90px);

    .charts {
      padding-top: 20px;
      height: calc(100% - 20px);
      overflow: auto;
      .chart {
        width: 100%;
        height: 400px;
        margin-bottom: 20px;
      }
    }
  }
}
</style>
