<template>
  <div class="key-param__container">
    <!-- 标题 -->
    <title-box :imgUrl="titleUrl" title="关键参数曲线" class="title-box__container">
      <div class="param-select">
        <el-button
          type="text"
          :class="{ isActive: cycle === '日' }"
          @click="changeCycle('日')"
        >
          日
        </el-button>
        <span class="divide">/</span>
        <el-button
          type="text"
          :class="{ isActive: cycle === '周' }"
          @click="changeCycle('周')"
        >
          周
        </el-button>
        <span class="divide">/</span>
        <el-button
          type="text"
          :class="{ isActive: cycle === '年' }"
          @click="changeCycle('年')"
        >
          年
        </el-button>
      </div>
    </title-box>
    <div class="chart">
      <div id="key-param__Echarts" class="echarts" />
    </div>
  </div>
</template>

<script>
import TitleBox from 'components/TitleBox.vue'

let frameChartObj = null

export default {
  components: {
    TitleBox,
  },
  data() {
    return {
      titleUrl: require('images/bigScreen/title.png'),
      cycle: '周',
    }
  },
  methods: {
    /**
     * 获取行样式, 设置正在过境的行
     */
    changeCycle(value) {
      this.cycle = value
    },
    /**
     * 初始化图表
     */
    initEcharts() {
      let options = {
        tooltip: {
          trigger: 'axis',
        },
        legend: {},
        toolbox: {
          show: false,
          feature: {
            dataZoom: {
              yAxisIndex: 'none',
            },
            dataView: { readOnly: false },
            magicType: { type: ['line', 'bar'] },
            restore: {},
            saveAsImage: {},
          },
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            formatter: '{value} °C',
          },
        },
        series: [
          {
            name: 'Highest',
            type: 'line',
            data: [10, 11, 13, 11, 12, 12, 9],
          },
          {
            name: 'Lowest',
            type: 'line',
            data: [1, -2, 2, 5, 3, 2, 0],
          },
        ],
      }
      frameChartObj = this.$echartsUtil.initEChart(
        document.getElementById('key-param__Echarts'),
        options
      )
    },
  },
  mounted() {
    this.initEcharts()
    window.addEventListener('resize', () => {
      frameChartObj.resize()
    })
  },
}
</script>

<style lang="scss" scoped>
.key-param__container {
  .title-box__container {
    position: relative;
    .param-select {
      position: absolute;
      top: 8px;
      right: 16px;
      color: #fff;
      .el-button {
        font-weight: 700;
        padding: 0;
        margin: 0;
        color: #818d95;
        font-size: 16px;
      }
      .isActive {
        color: #fff;
      }
      .divide {
        margin: 0 4px;
        font-weight: 900;
        color: #818d95;
      }
    }
  }
  .chart {
    height: 20vh;
    width: 100%;
    min-width: 400px;
  }
}
</style>
