<template>
  <div v-if="show" class="ruleInterpretation">
    <div class="header">
      <div class="title">
        <img src="@/assets/images/icon/back.svg" width="20px" @click="back" />
        详情
      </div>
    </div>
    <div class="content">
      <div class="title">
        {{ title.startTime }} ~ {{ title.endTime }}
        <b>故障圈次总数: {{ title.errorCunt }}</b>
      </div>

      <div class="charts">
        <div class="chart-content" v-for="(item, index) in curveData" :key="item">
          <div class="top">
            <div class="item">实际开始时间：{{ item.startTime }}</div>
            <div class="item">实际结束时间：{{ item.endTime }}</div>
            <div class="item">持续时间：{{ item.planSeconds }} s</div>
            <div class="item">代号：{{ item.code }}</div>
            <div class="item">
              <el-tag size="small">{{ item.receiveStation }}</el-tag>
              <el-tag size="small">{{ item.caretakerUser }}</el-tag>
            </div>
          </div>
          <div class="chart" :id="`chart${index}`"></div>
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
      title: {
        startTime: '',
        endTime: '',
        errorCunt: '',
      },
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
    initChart(id, data) {
      console.log(data, id)
      if (this.chart[id]) {
        this.chart[id]?.clear()
      }
      const chartDom = document.getElementById(id)
      if (!chartDom) {
        setTimeout(() => {
          this.initChart(id, data)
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
        tooltip: {
          trigger: 'axis',
        },
        yAxis: {
          type: 'value',
          boundaryGap: [0, '30%'],
        },
        backgroundColor: '#f5f6f7',
        grid: {
          top: '20px',
          left: '1%',
          right: '4%',
          bottom: '4%',
          containLabel: true,
        },
        visualMap: {
          type: 'piecewise',
          show: false,
          min: 0,
          max: 0,
          dimension: 0,
          seriesIndex: 0,
          // pieces: data.rangeDetailVoList,
          color: ['red'],
          pieces: data.rangeDetailVoList,
        },
        series: [
          {
            type: 'line',
            smooth: 0.6,
            symbol: 'none',
            silent: true,
            lineStyle: {
              color: '#64b0fd',
              width: 3,
            },
            areaStyle: {
              opacity: 1,
            },
            shadowBlur: {
              shadowBlur: 0,
            },
            data: data.dataList,
          },
        ],
      }

      option && myChart.setOption(option)
    },
  },
  mounted() {
    this.$EventBus.$on('showCurveInfo', (data) => {
      console.log(data, 'data')
      this.title.startTime = data.startTime
      this.title.endTime = data.endTime
      this.title.errorCunt = data.planDetailVoList.length
      this.curveData = data.planDetailVoList
      this.show = true
      for (let i = 0; i < data.planDetailVoList.length; i++) {
        const item = data.planDetailVoList[i]
        if (item) {
          this.initChart(`chart${i}`, item)
        }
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
    padding-bottom: 0;
    .title {
      display: flex;
      align-items: center;
      width: 100%;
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
    padding-top: 0;
    height: calc(100% - 90px);

    .title {
      height: 60px;
      line-height: 60px;
      b {
        margin-left: 10px;
      }
    }

    .charts {
      padding-top: 20px;
      height: calc(100% - 20px);
      overflow: auto;
      .chart-content {
        padding: 20px;
        margin-bottom: 20px;
        background-color: #f5f6f7;
        .top {
          display: flex;

          .item {
            margin-right: 30px;
            margin-bottom: 20px;

            .el-tag {
              margin-right: 20px;
            }
          }
        }
        .chart {
          width: 100%;
          height: 400px;
          margin-bottom: 20px;
        }
      }
    }
  }
}
</style>
