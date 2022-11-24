<template>
  <div class="data-statistic__container">
    <!-- 标题 -->
    <title-box :imgUrl="titleUrl" title="数据接收统计" class="title-box__container">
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
          :class="{ isActive: cycle === '月' }"
          @click="changeCycle('月')"
        >
          年
        </el-button>
      </div>
    </title-box>
    <!-- 数字面板 -->
    <div class="data-statistic__dashboard">
      <div class="data-transmission">
        <div class="title">累积数传圈次</div>
        <div class="value">400</div>
      </div>
      <div class="divide"></div>
      <div class="measure-control">
        <div class="title">累积测控圈次</div>
        <div class="value">600</div>
      </div>
      <div class="legend">
        <div class="item">
          <div class="item-data-transmission"></div>
          <div class="item-text">数传圈次接收质量</div>
        </div>
        <div class="item">
          <div class="item-measure-control"></div>
          <div class="item-text">测控圈次接收质量</div>
        </div>
      </div>
    </div>
    <div class="measure-chart">
      <div id="measure__Echarts" class="echarts" />
    </div>
    <div class="reception-chart">
      <!-- <div id="measure__Echarts" class="echarts" /> -->
    </div>
  </div>
</template>

<script>
import TitleBox from 'components/TitleBox.vue'

let measureEcharts = null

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
      measureEcharts = this.$echartsUtil.initEChart(
        document.getElementById('measure__Echarts'),
        options
      )
    },
  },
  mounted() {
    this.initEcharts()
    window.addEventListener('resize', () => {
      measureEcharts.resize()
    })
  },
}
</script>

<style lang="scss" scoped>
.data-statistic__container {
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
  .data-statistic__dashboard {
    display: flex;
    align-items: center;
    height: 74px;
    margin: 10px 0;
    padding-left: 6px;
    border-top: 1px solid #677a89;
    border-bottom: 1px solid #677a89;
    background-color: rgba($color: #000000, $alpha: 0.4);
    .data-transmission,
    .measure-control {
      height: 48px;
      .title {
        color: #9ba9aa;
        font-size: 12px;
        line-height: 12px;
        transform: scale(0.85);
        transform-origin: 0 0;
        margin-top: 6px;
      }
      .value {
        color: #fff;
        font-size: 32px;
        line-height: 32px;
        font-family: '站酷高端黑';
      }
    }
    .divide {
      width: 1px;
      height: 30px;
      border-right: 1px solid #a6a6a6;
      margin: 8px 14px 0 10px;
      transform: rotate(15deg);
    }
    .legend {
      height: 100%;
      flex: 1;
      margin-left: 34px;
      .item {
        &:first-child {
          margin-top: 24px;
        }
        display: flex;
        align-items: center;
        .item-data-transmission {
          width: 49px;
          height: 7px;
          background-color: #06f7a1;
        }
        .item-measure-control {
          width: 49px;
          height: 7px;
          background-color: #a8a9ab;
        }
        .item-text {
          font-size: 12px;
          transform: scale(0.85);
          transform-origin: 0 50%;
          color: #9ba3aa;
          margin-left: 12px;
        }
      }
    }
  }
  .measure-chart {
    height: 16vh;
    width: 100%;
    min-width: 400px;
  }
  .reception-chart {
    height: calc(64vh - 513px);
    width: 100%;
    background-color: rgba($color: #fff, $alpha: 0.1);
  }
}
</style>
